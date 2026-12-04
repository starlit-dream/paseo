import { usePublishPanelInstanceAttributes } from "@/panels/panel-instance-attributes";
import type {
  PluginAgentPanelProps,
  PluginPanelTargetParams,
  PluginWorkspacePanelProps,
  PluginTab,
} from "@getpaseo/plugin/client";
import type { PluginTheme } from "@getpaseo/plugin";
import { CircleAlert } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import invariant from "tiny-invariant";
import { useIsCompactFormFactor } from "@/constants/layout";
import { usePaneContext } from "@/panels/pane-context";
import { definePanel, type PanelDescriptor } from "@/panels/panel-registry";
import { useHostRuntimeClient, useHosts } from "@/runtime/host-runtime";
import { useSessionStore } from "@/stores/session-store";
import { useWorkspaceExists } from "@/stores/session-store-hooks";
import type { Theme } from "@/styles/theme";
import { normalizeWorkspaceOpaqueId } from "@/utils/workspace-identity";
import { usePluginHostNavigation } from "../host-navigation";
import { toPluginTheme } from "../theme";
import { pluginIconComponent } from "../icons";
import { useInstalledPlugin } from "../registry";
import { PluginInstallationProvider } from "../installation-provider";
import { SurfaceErrorBoundary } from "../surface-error-boundary";
import { parseRegisteredPluginPanelParams, resolvePluginWorkspacePanel } from "./resolution";
import { resolvePluginPlatform } from "../platform";

const EMPTY_WORKSPACE_PARAMS: PluginPanelTargetParams = Object.freeze({});

const pluginThemeMapping = (theme: Theme) => ({
  theme: toPluginTheme(theme),
});

function ValidatedPluginPanelSurface({
  contribution,
  target,
  revision,
  tab,
  theme,
  host,
  layout,
  navigation,
  workspaceId,
}: {
  contribution: NonNullable<ReturnType<typeof resolvePluginWorkspacePanel>>;
  target: Extract<import("@/workspace-tabs/model").WorkspaceTabTarget, { kind: "plugin" }>;
  revision: number;
  tab: PluginTab;
  theme: PluginTheme;
  host: { id: string; label: string };
  layout: { compact: boolean; platform: ReturnType<typeof resolvePluginPlatform> };
  navigation: ReturnType<typeof usePluginHostNavigation>;
  workspaceId: string;
}) {
  const parsed = useMemo(
    () => parseRegisteredPluginPanelParams(contribution, target),
    [contribution, target],
  );
  const workspaceParams = useMemo<PluginPanelTargetParams>(
    () => (parsed.ok ? Object.freeze({ ...parsed.params }) : EMPTY_WORKSPACE_PARAMS),
    [parsed],
  );
  const agentParams = useMemo(
    () =>
      parsed.ok && parsed.context === "agent"
        ? Object.freeze({ ...parsed.params, agentId: parsed.agentId })
        : null,
    [parsed],
  );

  if (!parsed.ok) {
    return <PluginPanelUnavailable />;
  }

  if (contribution.context === "workspace") {
    const props: PluginWorkspacePanelProps<PluginPanelTargetParams> = {
      // COMPAT(pluginPanelFlatProps): added in v0.13.0, remove after 2027-04-23
      context: "workspace",
      params: workspaceParams,
      revision,
      tab,
      theme,
      host,
      layout,
      navigation,
      workspaceId,
    };
    const Component = contribution.Component;
    return <Component {...props} />;
  }

  if (parsed.context !== "agent" || !agentParams) {
    return <PluginPanelUnavailable />;
  }

  const props: PluginAgentPanelProps<PluginPanelTargetParams> = {
    // COMPAT(pluginPanelFlatProps): added in v0.13.0, remove after 2027-04-23
    context: "agent",
    params: agentParams,
    revision,
    tab,
    theme,
    host,
    layout,
    navigation,
    workspaceId,
    // COMPAT(pluginPanelFlatProps): added in v0.13.0, remove after 2027-04-23
    agentId: parsed.agentId,
  };
  const Component = contribution.Component;
  return <Component {...props} />;
}

function PluginPanelBody({ theme }: { theme: PluginTheme }) {
  const {
    serverId,
    workspaceId,
    tabId,
    target,
    state: tabState,
    setCurrentTabState,
    panelRevision,
  } = usePaneContext();
  const [modified, setModified] = useState(false);
  usePublishPanelInstanceAttributes({ modified });
  const tab = useMemo<PluginTab>(
    () => ({ id: tabId, state: tabState, setState: setCurrentTabState, setModified }),
    [tabId, tabState, setCurrentTabState],
  );
  invariant(target.kind === "plugin", "PluginPanel requires plugin target");
  const plugin = useInstalledPlugin(serverId, target.pluginId);
  const contribution = resolvePluginWorkspacePanel(plugin, target);
  const workspaceExists = useWorkspaceExists(serverId, workspaceId);
  const agentExists = useSessionStore((state) => {
    if (target.context !== "agent") return null;
    const session = state.sessions[serverId];
    const agent = session?.agents.get(target.agentId) ?? session?.agentDetails.get(target.agentId);
    return (
      Boolean(agent) &&
      normalizeWorkspaceOpaqueId(agent?.workspaceId) === normalizeWorkspaceOpaqueId(workspaceId)
    );
  });
  const client = useHostRuntimeClient(serverId);
  const compact = useIsCompactFormFactor();
  const hosts = useHosts();
  const hostLabel = hosts.find((host) => host.serverId === serverId)?.label ?? serverId;
  const host = useMemo(() => ({ id: serverId, label: hostLabel }), [hostLabel, serverId]);
  const layout = useMemo(() => ({ compact, platform: resolvePluginPlatform() }), [compact]);
  const navigation = usePluginHostNavigation(serverId);

  if (!plugin || !contribution || !workspaceExists) {
    return <PluginPanelUnavailable />;
  }
  if (!client) {
    return <PluginPanelUnavailable message="Plugin host is offline." />;
  }
  if (contribution.context === "agent" && !agentExists) {
    return <PluginPanelUnavailable />;
  }

  return (
    <SurfaceErrorBoundary
      installation={plugin}
      Surface={contribution.Component}
      key={`${serverId}/${target.pluginId}/${target.panelId}/${target.context}`}
    >
      <PluginInstallationProvider plugin={plugin}>
        <ValidatedPluginPanelSurface
          contribution={contribution}
          target={target}
          revision={panelRevision ?? 0}
          tab={tab}
          theme={theme}
          host={host}
          layout={layout}
          navigation={navigation}
          workspaceId={workspaceId}
        />
      </PluginInstallationProvider>
    </SurfaceErrorBoundary>
  );
}

const ThemedPluginPanelBody = withUnistyles(PluginPanelBody);

function PluginPanel() {
  return <ThemedPluginPanelBody uniProps={pluginThemeMapping} />;
}

function PluginPanelUnavailable({
  message = "This plugin panel is unavailable.",
}: {
  message?: string;
}) {
  return (
    <View style={styles.unavailable}>
      <Text style={styles.unavailableText}>{message}</Text>
    </View>
  );
}

function usePluginPanelDescriptor(
  target: Extract<import("@/workspace-tabs/model").WorkspaceTabTarget, { kind: "plugin" }>,
  context: { serverId: string },
): PanelDescriptor {
  const plugin = useInstalledPlugin(context.serverId, target.pluginId);
  const panel = plugin?.workspacePanels.find(
    (contribution) => contribution.id === target.panelId && contribution.context === target.context,
  );
  if (!panel) {
    return {
      label: "Plugin unavailable",
      subtitle: target.pluginId,
      tooltip: "This plugin panel is unavailable",
      titleState: "ready",
      icon: CircleAlert,
      statusBucket: null,
    };
  }
  return {
    label: plugin!.i18n.resolve(panel.title, plugin!.locale),
    subtitle: target.pluginId,
    tooltip: plugin!.i18n.resolve(panel.title, plugin!.locale),
    titleState: "ready",
    icon: pluginIconComponent(panel.icon),
    statusBucket: null,
  };
}

export const pluginPanelRegistration = definePanel("plugin", {
  component: PluginPanel,
  useDescriptor: usePluginPanelDescriptor,
});

const styles = StyleSheet.create((theme) => ({
  unavailable: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing[4],
    backgroundColor: theme.colors.surface0,
  },
  unavailableText: {
    color: theme.colors.foregroundMuted,
  },
}));

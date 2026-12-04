import type { PluginFilePanelProps } from "@getpaseo/plugin/client";
import { usePanelTab } from "@/panels/panel-instance-attributes";
import { PluginInstallationProvider } from "@/plugins/installation-provider";
import { SurfaceErrorBoundary } from "@/plugins/surface-error-boundary";
import type { PluginFilePanel } from "./panels";

type PluginFilePanelHostProps = Omit<PluginFilePanelProps, "tab"> & {
  panel: PluginFilePanel;
  suspendPendingSave?: () => () => void;
};

function MountedPluginFilePanel({ panel, suspendPendingSave, ...props }: PluginFilePanelHostProps) {
  const tab = usePanelTab({ suspendPendingSave });
  const Component = panel.contribution.Component;
  return <Component {...props} tab={tab} />;
}

export function PluginFilePanelHost({
  panel,
  suspendPendingSave,
  ...props
}: PluginFilePanelHostProps) {
  const { plugin, contribution } = panel;
  const Component = contribution.Component;
  return (
    <SurfaceErrorBoundary installation={plugin} Surface={Component} key={panel.id}>
      <PluginInstallationProvider plugin={plugin}>
        <MountedPluginFilePanel {...props} panel={panel} suspendPendingSave={suspendPendingSave} />
      </PluginInstallationProvider>
    </SurfaceErrorBoundary>
  );
}

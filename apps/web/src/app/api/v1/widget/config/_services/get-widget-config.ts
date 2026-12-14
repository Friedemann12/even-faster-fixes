import { NARRATED_RECORDING_MAX_DURATION_SECONDS } from "@/app/_domains/feedback";

type GetWidgetConfigInput = {
  /** The Project's widget config, as the Project resolution includes it. */
  widgetConfig: { enabled: boolean } | null;
};

/**
 * What an embedding page needs to render the widget: whether the Project left
 * it on. A Project with no widget config row counts as enabled, so a widget
 * installed before the setting existed keeps working. Branding is always off
 * and a narrated Recording is always offered: this fork has no Plans to sell
 * white-labelling with or to count Recordings against.
 */
export function getWidgetConfig({ widgetConfig }: GetWidgetConfigInput) {
  return {
    enabled: widgetConfig?.enabled ?? true,
    branding: false,
    narratedRecordingOffered: true,
    narratedRecordingMaxDurationSeconds:
      NARRATED_RECORDING_MAX_DURATION_SECONDS,
  };
}

export type GetWidgetConfigOutput = ReturnType<typeof getWidgetConfig>;

import SteveModel from '@shell/plugins/steve/steve-class';

/**
 * VirtualMachine model — represents a QEMU/KVM virtual machine.
 * Extends SteveModel for integration with Rancher's resource management.
 */
export default class VirtualMachine extends SteveModel {
  get _availableActions() {
    const baseActions = super._availableActions;

    const running = this.status === 'running';

    return [
      {
        action:     'start',
        label:      'Start',
        icon:       'icon icon-play',
        enabled:    !running,
        weight:     10,
      },
      {
        action:     'stop',
        label:      'Stop',
        icon:       'icon icon-stop',
        enabled:    running,
        weight:     20,
      },
      {
        action:     'restart',
        label:      'Restart',
        icon:       'icon icon-refresh',
        enabled:    running,
        weight:     30,
      },
      ...baseActions,
    ];
  }

  get name() {
    return this.metadata?.name || this.spec?.name || '';
  }

  get status() {
    return this.spec?.status || 'unknown';
  }

  get vcpus() {
    return this.spec?.vcpus || 0;
  }

  get memory() {
    return this.spec?.memory || 0;
  }

  get disk() {
    return this.spec?.disk || 0;
  }

  get osType() {
    return this.spec?.osType || 'unknown';
  }

  get ipAddress() {
    return this.spec?.ipAddress || '';
  }

  get isRunning() {
    return this.status === 'running';
  }

  get stateDisplay() {
    const states: Record<string, string> = {
      running:  'Running',
      stopped:  'Stopped',
      paused:   'Paused',
      starting: 'Starting',
      stopping: 'Stopping',
      unknown:  'Unknown',
    };

    return states[this.status] || this.status;
  }

  get stateColor() {
    const colors: Record<string, string> = {
      running:  'text-success',
      stopped:  'text-muted',
      paused:   'text-warning',
      starting: 'text-info',
      stopping: 'text-info',
      unknown:  'text-muted',
    };

    return colors[this.status] || 'text-muted';
  }
}

<template>
  <div>
    <div class="row mb-20">
      <div class="col span-6">
        <h1>Virtual Machines</h1>
      </div>
      <div class="col span-6 text-right">
        <button class="btn role-primary" @click="goToCreateVM">
          Create VM
        </button>
        <button class="btn role-secondary ml-10" @click="refresh">
          <i class="icon icon-refresh" :class="{ 'icon-spin': loading }" />
          Refresh
        </button>
      </div>
    </div>

    <div v-if="loading && !vms.length" class="row">
      <div class="col span-12 text-center">
        <i class="icon icon-spinner icon-spin icon-lg" />
        <p>Loading virtual machines...</p>
      </div>
    </div>

    <div v-else-if="error" class="row">
      <div class="col span-12">
        <div class="banner banner-error">
          <p>{{ error }}</p>
        </div>
      </div>
    </div>

    <div v-else-if="!vms.length" class="row">
      <div class="col span-12">
        <div class="banner banner-info">
          <p>No virtual machines found. Click "Create VM" to create your first virtual machine.</p>
        </div>
      </div>
    </div>

    <div v-else>
      <table class="table fixed">
        <thead>
          <tr>
            <th>Name</th>
            <th>Status</th>
            <th>vCPUs</th>
            <th>Memory (MB)</th>
            <th>Disk (GB)</th>
            <th>OS Type</th>
            <th>IP Address</th>
            <th class="actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="vm in vms"
            :key="vm.id"
            class="main-row"
          >
            <td>
              <a @click="goToDetail(vm.id)">{{ vm.name }}</a>
            </td>
            <td>
              <span class="badge-state" :class="statusClass(vm.status)">
                {{ statusLabel(vm.status) }}
              </span>
            </td>
            <td>{{ vm.vcpus }}</td>
            <td>{{ vm.memory }}</td>
            <td>{{ vm.disk }}</td>
            <td>{{ vm.osType }}</td>
            <td>{{ vm.ipAddress || '—' }}</td>
            <td class="actions">
              <div class="btn-group">
                <button
                  v-if="vm.status !== 'running'"
                  class="btn btn-sm role-primary"
                  @click="startVM(vm)"
                >
                  Start
                </button>
                <button
                  v-if="vm.status === 'running'"
                  class="btn btn-sm role-tertiary"
                  @click="stopVM(vm)"
                >
                  Stop
                </button>
                <button
                  v-if="vm.status === 'running'"
                  class="btn btn-sm role-secondary"
                  @click="restartVM(vm)"
                >
                  Restart
                </button>
                <button
                  class="btn btn-sm role-secondary"
                  @click="confirmDelete(vm)"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="deleteTarget" class="modal-overlay" @click.self="deleteTarget = null">
      <div class="modal-container">
        <div class="modal-header">
          <h3>Delete Virtual Machine</h3>
        </div>
        <div class="modal-body">
          <p>
            Are you sure you want to delete <strong>{{ deleteTarget.name }}</strong>?
            This action cannot be undone.
          </p>
          <p v-if="deleteTarget.status === 'running'" class="text-warning">
            This VM is currently running. It will be stopped before deletion.
          </p>
        </div>
        <div class="modal-footer">
          <button class="btn role-secondary" @click="deleteTarget = null">
            Cancel
          </button>
          <button class="btn role-primary bg-error" @click="deleteVM">
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import Vue from 'vue';

interface VMItem {
  id: string;
  name: string;
  status: string;
  vcpus: number;
  memory: number;
  disk: number;
  osType: string;
  ipAddress: string;
}

interface Data {
  loading: boolean;
  error: string;
  vms: VMItem[];
  deleteTarget: VMItem | null;
}

export default Vue.extend({
  name: 'QemuVMList',

  data(): Data {
    return {
      loading:      false,
      error:        '',
      vms:          [],
      deleteTarget: null,
    };
  },

  mounted() {
    this.refresh();
  },

  methods: {
    async refresh(): Promise<void> {
      this.loading = true;
      this.error = '';

      try {
        // TODO: Replace with actual API call
        this.vms = await this.fetchVMs();
      } catch (err: any) {
        this.error = err?.message || 'Failed to fetch virtual machines.';
      } finally {
        this.loading = false;
      }
    },

    async fetchVMs(): Promise<VMItem[]> {
      // TODO: Replace with actual API call to Go Gin backend
      // const res = await fetch('/api/v1/vms');
      // return res.json();
      return [
        { id: '1', name: 'ubuntu-server', status: 'running', vcpus: 4, memory: 8192, disk: 50, osType: 'Ubuntu 22.04', ipAddress: '192.168.122.10' },
        { id: '2', name: 'debian-dev', status: 'stopped', vcpus: 2, memory: 4096, disk: 30, osType: 'Debian 12', ipAddress: '' },
        { id: '3', name: 'centos-test', status: 'running', vcpus: 2, memory: 4096, disk: 40, osType: 'CentOS 9', ipAddress: '192.168.122.20' },
      ];
    },

    statusClass(status: string): string {
      const map: Record<string, string> = {
        running:  'bg-success',
        stopped:  'bg-muted',
        paused:   'bg-warning',
        starting: 'bg-info',
        stopping: 'bg-info',
      };

      return map[status] || 'bg-muted';
    },

    statusLabel(status: string): string {
      const map: Record<string, string> = {
        running:  'Running',
        stopped:  'Stopped',
        paused:   'Paused',
        starting: 'Starting',
        stopping: 'Stopping',
      };

      return map[status] || status;
    },

    async startVM(vm: VMItem): Promise<void> {
      // TODO: POST /api/v1/vms/:id/start
      vm.status = 'running';
    },

    async stopVM(vm: VMItem): Promise<void> {
      // TODO: POST /api/v1/vms/:id/stop
      vm.status = 'stopped';
    },

    async restartVM(vm: VMItem): Promise<void> {
      // TODO: POST /api/v1/vms/:id/restart
      vm.status = 'running';
    },

    confirmDelete(vm: VMItem): void {
      this.deleteTarget = vm;
    },

    async deleteVM(): Promise<void> {
      if (!this.deleteTarget) return;

      // TODO: DELETE /api/v1/vms/:id
      this.vms = this.vms.filter((v) => v.id !== this.deleteTarget!.id);
      this.deleteTarget = null;
    },

    goToDetail(id: string): void {
      this.$router.push({
        name:   'qemu-manager-c-cluster-vm-detail',
        params: { cluster: '_', id },
      });
    },

    goToCreateVM(): void {
      this.$router.push({
        name:   'qemu-manager-c-cluster-vm-create',
        params: { cluster: '_' },
      });
    },
  },
});
</script>

<style scoped>
.table.fixed {
  width: 100%;
  border-collapse: collapse;
}

.table.fixed th,
.table.fixed td {
  padding: 8px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

.actions {
  text-align: right;
  white-space: nowrap;
}

.main-row {
  cursor: default;
}

.main-row a {
  cursor: pointer;
}

.badge-state {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  color: #fff;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-container {
  background: var(--card-bg, #fff);
  border-radius: var(--border-radius);
  width: 500px;
  max-width: 90vw;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 12px 20px;
  border-top: 1px solid var(--border);
  text-align: right;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>

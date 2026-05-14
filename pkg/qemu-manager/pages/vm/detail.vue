<template>
  <div>
    <div class="row mb-20">
      <div class="col span-12">
        <a class="btn role-tertiary btn-sm" @click="goBack">
          <i class="icon icon-chevron-left" />
          Back to VM List
        </a>
      </div>
    </div>

    <div v-if="loading" class="row">
      <div class="col span-12 text-center">
        <i class="icon icon-spinner icon-spin icon-lg" />
        <p>Loading VM details...</p>
      </div>
    </div>

    <div v-else-if="error" class="row">
      <div class="col span-12">
        <div class="banner banner-error">
          <p>{{ error }}</p>
        </div>
      </div>
    </div>

    <div v-else>
      <!-- VM Detail Header -->
      <div class="row mb-20">
        <div class="col span-8">
          <h1>
            {{ vm.name }}
            <span class="badge-state ml-10" :class="statusClass">{{ statusLabel }}</span>
          </h1>
        </div>
        <div class="col span-4 text-right">
          <button
            v-if="vm.status !== 'running'"
            class="btn role-primary"
            @click="startVM"
          >
            <i class="icon icon-play" />
            Start
          </button>
          <button
            v-if="vm.status === 'running'"
            class="btn role-tertiary"
            @click="stopVM"
          >
            <i class="icon icon-stop" />
            Stop
          </button>
          <button
            v-if="vm.status === 'running'"
            class="btn role-secondary ml-5"
            @click="restartVM"
          >
            <i class="icon icon-refresh" />
            Restart
          </button>
          <button
            class="btn role-secondary ml-5"
            @click="confirmDelete"
          >
            Delete
          </button>
        </div>
      </div>

      <!-- VM Info Cards -->
      <div class="row mb-20">
        <div class="col span-6">
          <div class="card">
            <div class="card-header">General Information</div>
            <div class="card-body">
              <div class="info-row">
                <span class="info-label">Name:</span>
                <span class="info-value">{{ vm.name }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Status:</span>
                <span class="info-value badge-state" :class="statusClass">{{ statusLabel }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">OS Type:</span>
                <span class="info-value">{{ vm.osType || '—' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">IP Address:</span>
                <span class="info-value">{{ vm.ipAddress || '—' }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="col span-6">
          <div class="card">
            <div class="card-header">Resources</div>
            <div class="card-body">
              <div class="info-row">
                <span class="info-label">vCPUs:</span>
                <span class="info-value">{{ vm.vcpus }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Memory:</span>
                <span class="info-value">{{ vm.memory }} MB</span>
              </div>
              <div class="info-row">
                <span class="info-label">Disk:</span>
                <span class="info-value">{{ vm.disk }} GB</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Console Access -->
      <div class="row mb-20">
        <div class="col span-12">
          <div class="card">
            <div class="card-header">Console Access</div>
            <div class="card-body">
              <div v-if="vm.status === 'running'">
                <p>Console access is available for this VM.</p>
                <button class="btn role-primary" @click="openConsole">
                  Open Console
                </button>
              </div>
              <div v-else>
                <p class="text-muted">Start the VM to access its console.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
      <div class="modal-container">
        <div class="modal-header">
          <h3>Delete Virtual Machine</h3>
        </div>
        <div class="modal-body">
          <p>
            Are you sure you want to delete <strong>{{ vm.name }}</strong>?
            This action cannot be undone.
          </p>
        </div>
        <div class="modal-footer">
          <button class="btn role-secondary" @click="showDeleteModal = false">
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

interface VMDetail {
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
  vm: VMDetail;
  showDeleteModal: boolean;
}

export default Vue.extend({
  name: 'QemuVMDetail',

  props: {
    id: {
      type:    String,
      required: true,
    },
  },

  data(): Data {
    return {
      loading:         true,
      error:           '',
      vm:              {
        id:        '',
        name:      '',
        status:    'unknown',
        vcpus:     0,
        memory:    0,
        disk:      0,
        osType:    '',
        ipAddress: '',
      },
      showDeleteModal: false,
    };
  },

  computed: {
    statusClass(): string {
      const map: Record<string, string> = {
        running:  'bg-success',
        stopped:  'bg-muted',
        paused:   'bg-warning',
        starting: 'bg-info',
        stopping: 'bg-info',
      };

      return map[this.vm.status] || 'bg-muted';
    },

    statusLabel(): string {
      const map: Record<string, string> = {
        running:  'Running',
        stopped:  'Stopped',
        paused:   'Paused',
        starting: 'Starting',
        stopping: 'Stopping',
      };

      return map[this.vm.status] || this.vm.status;
    },
  },

  mounted() {
    this.fetchVM();
  },

  methods: {
    async fetchVM(): Promise<void> {
      this.loading = true;
      this.error = '';

      try {
        // TODO: Replace with GET /api/v1/vms/:id
        this.vm = await this.mockFetchVM(this.id);
      } catch (err: any) {
        this.error = err?.message || 'Failed to fetch VM details.';
      } finally {
        this.loading = false;
      }
    },

    async mockFetchVM(id: string): Promise<VMDetail> {
      // Mock data — replace with actual API call
      const mockVMs: Record<string, VMDetail> = {
        '1': { id: '1', name: 'ubuntu-server', status: 'running', vcpus: 4, memory: 8192, disk: 50, osType: 'Ubuntu 22.04', ipAddress: '192.168.122.10' },
        '2': { id: '2', name: 'debian-dev', status: 'stopped', vcpus: 2, memory: 4096, disk: 30, osType: 'Debian 12', ipAddress: '' },
        '3': { id: '3', name: 'centos-test', status: 'running', vcpus: 2, memory: 4096, disk: 40, osType: 'CentOS 9', ipAddress: '192.168.122.20' },
      };

      return mockVMs[id] || mockVMs['1'];
    },

    async startVM(): Promise<void> {
      // TODO: POST /api/v1/vms/:id/start
      this.vm.status = 'running';
    },

    async stopVM(): Promise<void> {
      // TODO: POST /api/v1/vms/:id/stop
      this.vm.status = 'stopped';
    },

    async restartVM(): Promise<void> {
      // TODO: POST /api/v1/vms/:id/restart
      this.vm.status = 'running';
    },

    confirmDelete(): void {
      this.showDeleteModal = true;
    },

    async deleteVM(): Promise<void> {
      // TODO: DELETE /api/v1/vms/:id
      this.showDeleteModal = false;
      this.goBack();
    },

    openConsole(): void {
      // TODO: Open VNC/SPICE console in new window
      window.open(`/api/v1/vms/${ this.id }/console`, '_blank');
    },

    goBack(): void {
      this.$router.push({
        name:   'qemu-manager-c-cluster-vms',
        params: { cluster: '_' },
      });
    },
  },
});
</script>

<style scoped>
.card {
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  background: var(--card-bg, #fff);
  padding: 16px;
}

.card-header {
  font-size: 13px;
  color: var(--muted);
  margin-bottom: 12px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 8px;
}

.info-row {
  display: flex;
  padding: 4px 0;
}

.info-label {
  width: 120px;
  flex-shrink: 0;
  color: var(--muted);
  font-size: 13px;
}

.info-value {
  font-size: 14px;
}

.badge-state {
  display: inline-block;
  padding: 2px 12px;
  border-radius: 10px;
  font-size: 13px;
  color: #fff;
  vertical-align: middle;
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

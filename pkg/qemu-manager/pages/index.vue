<template>
  <div>
    <h1 class="mb-20">QEMU Manager — Dashboard</h1>

    <div v-if="loading" class="row">
      <div class="col span-12">
        <i class="icon icon-spinner icon-spin icon-lg" />
        <span class="ml-10">Loading KVM host information...</span>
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
      <!-- KVM Host Summary -->
      <div class="row mb-20">
        <div class="col span-12">
          <h2>KVM Host</h2>
          <div class="row">
            <div class="col span-4">
              <div class="card">
                <div class="card-header">Hostname</div>
                <div class="card-body">
                  <p class="text-bold">{{ server.hostname || '—' }}</p>
                </div>
              </div>
            </div>
            <div class="col span-4">
              <div class="card">
                <div class="card-header">CPU Cores</div>
                <div class="card-body">
                  <p class="text-bold">{{ server.cpuTotal || '—' }}</p>
                </div>
              </div>
            </div>
            <div class="col span-4">
              <div class="card">
                <div class="card-header">Memory</div>
                <div class="card-body">
                  <p class="text-bold">{{ formatMemory(server.memoryTotal) }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- VM Overview -->
      <div class="row mb-20">
        <div class="col span-12">
          <h2>Virtual Machines Overview</h2>
        </div>
      </div>

      <div class="row">
        <div class="col span-3">
          <div class="card">
            <div class="card-header">Total VMs</div>
            <div class="card-body">
              <p class="text-bold text-xxl">{{ vms.length }}</p>
            </div>
          </div>
        </div>
        <div class="col span-3">
          <div class="card">
            <div class="card-header">Running</div>
            <div class="card-body">
              <p class="text-bold text-success text-xxl">{{ runningCount }}</p>
            </div>
          </div>
        </div>
        <div class="col span-3">
          <div class="card">
            <div class="card-header">Stopped</div>
            <div class="card-body">
              <p class="text-bold text-muted text-xxl">{{ stoppedCount }}</p>
            </div>
          </div>
        </div>
        <div class="col span-3">
          <div class="card">
            <div class="card-header">Total vCPUs</div>
            <div class="card-body">
              <p class="text-bold text-xxl">{{ totalVcpus }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="row mt-20">
        <div class="col span-12">
          <button class="btn role-primary" @click="goToCreateVM">
            Create Virtual Machine
          </button>
          <button class="btn role-secondary ml-10" @click="refresh">
            Refresh
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import Vue from 'vue';

interface VMSummary {
  id: string;
  name: string;
  status: string;
  vcpus: number;
  memory: number;
}

interface ServerInfo {
  hostname: string;
  cpuTotal: number;
  memoryTotal: number;
}

interface Data {
  loading: boolean;
  error: string;
  server: ServerInfo;
  vms: VMSummary[];
}

export default Vue.extend({
  name: 'QemuDashboard',

  data(): Data {
    return {
      loading: true,
      error:   '',
      server:  {
        hostname:    '',
        cpuTotal:    0,
        memoryTotal: 0,
      },
      vms: [],
    };
  },

  computed: {
    runningCount(): number {
      return this.vms.filter((vm) => vm.status === 'running').length;
    },

    stoppedCount(): number {
      return this.vms.filter((vm) => vm.status === 'stopped').length;
    },

    totalVcpus(): number {
      return this.vms.reduce((sum, vm) => sum + vm.vcpus, 0);
    },
  },

  mounted() {
    this.refresh();
  },

  methods: {
    async refresh(): Promise<void> {
      this.loading = true;
      this.error = '';

      try {
        const [serverRes, vmsRes] = await Promise.all([
          this.fetchServer(),
          this.fetchVMs(),
        ]);

        this.server = serverRes;
        this.vms = vmsRes;
      } catch (err: any) {
        this.error = err?.message || 'Failed to fetch KVM host information. Ensure the QEMU Manager backend service is running.';
      } finally {
        this.loading = false;
      }
    },

    async fetchServer(): Promise<ServerInfo> {
      // TODO: Replace with actual API call to Go Gin backend
      // const res = await fetch('/api/v1/server');
      // return res.json();
      return {
        hostname:    'kvm-host.local',
        cpuTotal:    16,
        memoryTotal: 34359738368,
      };
    },

    async fetchVMs(): Promise<VMSummary[]> {
      // TODO: Replace with actual API call to Go Gin backend
      // const res = await fetch('/api/v1/vms');
      // return res.json();
      return [
        { id: '1', name: 'ubuntu-server', status: 'running', vcpus: 4, memory: 8192 },
        { id: '2', name: 'debian-dev', status: 'stopped', vcpus: 2, memory: 4096 },
        { id: '3', name: 'centos-test', status: 'running', vcpus: 2, memory: 4096 },
      ];
    },

    formatMemory(bytes: number): string {
      if (!bytes) return '—';
      const gb = bytes / (1024 * 1024 * 1024);

      return `${ gb.toFixed(1) } GB`;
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
.card {
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  background: var(--card-bg, #fff);
  padding: 16px;
  min-height: 80px;
}

.card-header {
  font-size: 13px;
  color: var(--muted);
  margin-bottom: 8px;
}

.card-body {
  font-size: 16px;
}

.text-xxl {
  font-size: 28px;
  line-height: 1.2;
}
</style>

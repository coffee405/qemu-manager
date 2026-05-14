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

    <h1>{{ isEdit ? 'Edit Virtual Machine' : 'Create Virtual Machine' }}</h1>

    <div class="row mt-20">
      <div class="col span-8">
        <form @submit.prevent="submitForm">
          <!-- Name -->
          <div class="form-group">
            <label class="form-label" for="vm-name">
              VM Name <span class="text-error">*</span>
            </label>
            <input
              id="vm-name"
              v-model="form.name"
              type="text"
              class="form-control"
              placeholder="e.g. ubuntu-server"
              required
            />
          </div>

          <!-- OS Type -->
          <div class="form-group">
            <label class="form-label" for="vm-os-type">Operating System</label>
            <select
              id="vm-os-type"
              v-model="form.osType"
              class="form-control"
            >
              <option value="">— Select —</option>
              <option value="ubuntu-2204">Ubuntu 22.04 LTS</option>
              <option value="ubuntu-2404">Ubuntu 24.04 LTS</option>
              <option value="debian-12">Debian 12</option>
              <option value="centos-9">CentOS 9</option>
              <option value="rhel-9">RHEL 9</option>
              <option value="fedora-40">Fedora 40</option>
              <option value="windows-11">Windows 11</option>
              <option value="other">Other</option>
            </select>
          </div>

          <!-- Resources -->
          <div class="row">
            <div class="col span-4">
              <div class="form-group">
                <label class="form-label" for="vm-vcpus">
                  vCPUs <span class="text-error">*</span>
                </label>
                <input
                  id="vm-vcpus"
                  v-model.number="form.vcpus"
                  type="number"
                  class="form-control"
                  min="1"
                  max="64"
                  required
                />
              </div>
            </div>
            <div class="col span-4">
              <div class="form-group">
                <label class="form-label" for="vm-memory">
                  Memory (MB) <span class="text-error">*</span>
                </label>
                <input
                  id="vm-memory"
                  v-model.number="form.memory"
                  type="number"
                  class="form-control"
                  min="512"
                  step="512"
                  required
                />
              </div>
            </div>
            <div class="col span-4">
              <div class="form-group">
                <label class="form-label" for="vm-disk">
                  Disk Size (GB) <span class="text-error">*</span>
                </label>
                <input
                  id="vm-disk"
                  v-model.number="form.disk"
                  type="number"
                  class="form-control"
                  min="5"
                  required
                />
              </div>
            </div>
          </div>

          <!-- Network -->
          <div class="form-group">
            <label class="form-label" for="vm-network">Network</label>
            <select
              id="vm-network"
              v-model="form.network"
              class="form-control"
            >
              <option value="default">Default (NAT)</option>
              <option value="bridge">Bridge</option>
              <option value="host">Host</option>
            </select>
          </div>

          <!-- ISO Source -->
          <div class="form-group">
            <label class="form-label" for="vm-iso">ISO Image Path</label>
            <input
              id="vm-iso"
              v-model="form.isoPath"
              type="text"
              class="form-control"
              placeholder="/var/lib/libvirt/images/ubuntu-22.04.iso"
            />
          </div>

          <!-- Actions -->
          <div class="form-actions mt-20">
            <button type="submit" class="btn role-primary" :disabled="submitting">
              <i v-if="submitting" class="icon icon-spinner icon-spin" />
              {{ isEdit ? 'Update VM' : 'Create VM' }}
            </button>
            <button type="button" class="btn role-secondary ml-10" @click="goBack">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import Vue from 'vue';

interface VMForm {
  name: string;
  osType: string;
  vcpus: number;
  memory: number;
  disk: number;
  network: string;
  isoPath: string;
}

interface Data {
  isEdit: boolean;
  submitting: boolean;
  form: VMForm;
}

export default Vue.extend({
  name: 'QemuVMCreate',

  data(): Data {
    return {
      isEdit:     false,
      submitting: false,
      form:       {
        name:    '',
        osType:  '',
        vcpus:   2,
        memory:  4096,
        disk:    30,
        network: 'default',
        isoPath: '',
      },
    };
  },

  methods: {
    async submitForm(): Promise<void> {
      this.submitting = true;

      try {
        if (this.isEdit) {
          // TODO: PUT /api/v1/vms/:id
          console.log('Updating VM:', this.form);
        } else {
          // TODO: POST /api/v1/vms
          console.log('Creating VM:', this.form);
        }

        this.goBack();
      } catch (err: any) {
        console.error('Failed to save VM:', err);
      } finally {
        this.submitting = false;
      }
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
.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  margin-bottom: 4px;
  font-size: 14px;
  color: var(--input-label);
}

.form-control {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  font-size: 14px;
  background: var(--input-bg, #fff);
  color: var(--input-text, #000);
  box-sizing: border-box;
}

.form-control:focus {
  border-color: var(--primary);
  outline: none;
  box-shadow: 0 0 0 2px rgba(var(--primary-rgb), 0.2);
}

.form-actions {
  padding-top: 16px;
  border-top: 1px solid var(--border);
}
</style>

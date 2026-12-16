import { it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { reactive } from 'vue';
const sync = vi.hoisted(() => ({ value: null }));
vi.mock('../src/stores/useSyncStore', () => ({ useSyncStore: () => sync.value }));
vi.mock('../src/auth', () => ({ auth: { currentUser: { email: 'a@b.co', displayName: '', emailVerified: true } }, signOut: vi.fn(), updateProfile: vi.fn(() => Promise.resolve()) }));
vi.mock('../src/services/api', () => ({ apiFetch: vi.fn() }));
vi.mock('../src/components/BillingPanel.vue', () => ({ default: { template: '<div />' } }));
vi.mock('../src/components/OwnAiSettings.vue', () => ({ default: { template: '<div />' } }));
vi.mock('../src/services/ownAi', () => ({ forgetAllOwnAiKeys: vi.fn() }));
import ProfileSection from '../src/sections/ProfileSection.vue';
import { useUserStore } from '../src/stores/useUserStore';
import { useAppStore } from '../src/stores/useAppStore';

const stubs = {
  VRow: { template: '<div><slot /></div>' }, VCol: { template: '<div><slot /></div>' },
  VForm: { emits: ['submit'], template: '<form @submit="$emit(\'submit\', $event)"><slot /></form>' },
  VTextField: { props: ['modelValue', 'label', 'errorMessages'], emits: ['update:modelValue'], template: '<label>{{ label }}<input :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" /><span class="err">{{ errorMessages }}</span></label>' },
  VBtn: { props: ['type', 'loading', 'disabled'], template: '<button :type="type || \'button\'"><slot /></button>' },
  VAvatar: { template: '<div><slot /></div>' }, VImg: true, VDialog: true, VCard: true, VCardText: true, VCardActions: true, RouterLink: { template: '<a><slot /></a>' }
};
let pinia;
beforeEach(() => {
  pinia = createPinia(); setActivePinia(pinia);
  sync.value = reactive({ _isHydrated: true, status: 'synced', pending: false, error: '', persistState: vi.fn(function () { this.pending = true; }), flushPersist: vi.fn(async function () { this.pending = false; return true; }) });
});
const mountIt = () => mount(ProfileSection, { global: { plugins: [pinia], stubs } });

it('shows the profile that arrives from the cloud after the panel opened', async () => {
  const wrapper = mountIt();
  expect(wrapper.find('input').element.value).toBe('');
  useUserStore().profile = { name: 'Angel', email: '', course: 'Direito', photo: '' };
  await flushPromises();
  expect(wrapper.findAll('input')[0].element.value).toBe('Angel');
  expect(wrapper.findAll('input')[2].element.value).toBe('Direito');
  clearTimeout(useAppStore().toastTimeout);
});

it('saves the name without e-mail or course and confirms after the cloud save', async () => {
  const wrapper = mountIt();
  await wrapper.findAll('input')[0].setValue('Angel');
  await wrapper.find('form').trigger('submit');
  await flushPromises();
  expect(useUserStore().profile.name).toBe('Angel');
  expect(sync.value.flushPersist).toHaveBeenCalled();
  expect(useAppStore().toast.message).toBe('Perfil atualizado.');
  clearTimeout(useAppStore().toastTimeout);
});

it('says so when the cloud save fails instead of claiming success', async () => {
  sync.value.flushPersist = vi.fn(async function () { this.status = 'error'; this.error = 'Não foi possível sincronizar.'; return false; });
  const wrapper = mountIt();
  await wrapper.findAll('input')[0].setValue('Angel');
  await wrapper.findAll('input')[2].setValue('Direito');
  await wrapper.find('form').trigger('submit');
  await flushPromises();
  expect(useUserStore().profile.course).toBe('Direito');
  expect(wrapper.text()).toContain('não foi possível enviar para a nuvem');
  expect(useAppStore().toast.visible).toBeFalsy();
  clearTimeout(useAppStore().toastTimeout);
});

it('rejects an invalid contact e-mail', async () => {
  const wrapper = mountIt();
  await wrapper.findAll('input')[0].setValue('Angel');
  await wrapper.findAll('input')[1].setValue('angel@');
  await wrapper.find('form').trigger('submit');
  await flushPromises();
  expect(sync.value.flushPersist).not.toHaveBeenCalled();
  expect(wrapper.text()).toContain('Digite um e-mail válido');
});

it('removes the photo and saves the change', async () => {
  useUserStore().profile = { name: 'Angel', email: '', course: '', photo: 'data:image/jpeg;base64,AAAA' };
  const wrapper = mountIt();
  await flushPromises();
  const remove = wrapper.findAll('button').find(b => b.text() === 'Remover foto');
  await remove.trigger('click');
  await flushPromises();
  expect(useUserStore().profile.photo).toBe('');
  expect(sync.value.flushPersist).toHaveBeenCalled();
  expect(useAppStore().toast.message).toBe('Foto removida.');
  clearTimeout(useAppStore().toastTimeout);
});

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { validateName, validateEmail, validatePassword } from '@/utils/validation';

const router = useRouter();
const authStore = useAuthStore();

const nev = ref('');
const email = ref('');
const jelszo = ref('');
const jelszoUjra = ref('');
const errorMessage = ref('');
const isLoading = ref(false);

// Mezőnkénti hibaüzenetek tárolása
const fieldErrors = ref({
  nev: '',
  email: '',
  jelszo: '',
  jelszoUjra: ''
});

function checkName() {
  fieldErrors.value.nev = validateName(nev.value);
}

function checkEmail() {
  fieldErrors.value.email = validateEmail(email.value);
}

function checkPassword() {
  fieldErrors.value.jelszo = validatePassword(jelszo.value);
  if (jelszoUjra.value) {
    checkPasswordConfirm();
  }
}

function checkPasswordConfirm() {
  if (!jelszoUjra.value) {
    fieldErrors.value.jelszoUjra = 'A jelszó megerősítése kötelező.';
  } else if (jelszo.value !== jelszoUjra.value) {
    fieldErrors.value.jelszoUjra = 'A két jelszó nem egyezik meg.';
  } else {
    fieldErrors.value.jelszoUjra = '';
  }
}

function validateAllFields() {
  checkName();
  checkEmail();
  checkPassword();
  checkPasswordConfirm();

  return (
    !fieldErrors.value.nev &&
    !fieldErrors.value.email &&
    !fieldErrors.value.jelszo &&
    !fieldErrors.value.jelszoUjra
  );
}

async function handleRegister() {
  errorMessage.value = '';

  if (!validateAllFields()) {
    return;
  }

  try {
    isLoading.value = true;
    await authStore.register({
      nev: nev.value.trim(),
      email: email.value.trim().toLowerCase(),
      jelszo: jelszo.value
    });

    router.push({ name: 'login', query: { registered: '1' } });
  } catch (err) {
    errorMessage.value = err.message || 'Hiba történt a regisztráció során';
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card card">
      <div class="auth-header">
        <span class="auth-logo">T</span>
        <h2 class="auth-title">Diák Regisztráció</h2>
        <p class="auth-subtitle">Hozz létre új diák fiókot az időpontok foglalásához</p>
      </div>

      <div v-if="errorMessage" class="alert alert-danger">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleRegister" class="auth-form" novalidate>
        <div class="form-group">
          <label for="reg-name">Teljes név</label>
          <input
            id="reg-name"
            v-model="nev"
            type="text"
            class="form-control"
            :class="{ 'form-control--error': fieldErrors.nev }"
            placeholder="Pl. Kovács Péter"
            @blur="checkName"
            @input="fieldErrors.nev && checkName()"
            required
          />
          <p v-if="fieldErrors.nev" class="field-error">{{ fieldErrors.nev }}</p>
        </div>

        <div class="form-group">
          <label for="reg-email">E-mail cím</label>
          <input
            id="reg-email"
            v-model="email"
            type="email"
            class="form-control"
            :class="{ 'form-control--error': fieldErrors.email }"
            placeholder="pelda@email.hu"
            autocomplete="email"
            @blur="checkEmail"
            @input="fieldErrors.email && checkEmail()"
            required
          />
          <p v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</p>
        </div>

        <div class="form-group">
          <label for="reg-password">Jelszó (legalább 6 karakter, betű és szám)</label>
          <input
            id="reg-password"
            v-model="jelszo"
            type="password"
            class="form-control"
            :class="{ 'form-control--error': fieldErrors.jelszo }"
            placeholder="••••••••"
            autocomplete="new-password"
            @blur="checkPassword"
            @input="fieldErrors.jelszo && checkPassword()"
            required
          />
          <p v-if="fieldErrors.jelszo" class="field-error">{{ fieldErrors.jelszo }}</p>
        </div>

        <div class="form-group">
          <label for="reg-password-again">Jelszó újra</label>
          <input
            id="reg-password-again"
            v-model="jelszoUjra"
            type="password"
            class="form-control"
            :class="{ 'form-control--error': fieldErrors.jelszoUjra }"
            placeholder="••••••••"
            autocomplete="new-password"
            @blur="checkPasswordConfirm"
            @input="fieldErrors.jelszoUjra && checkPasswordConfirm()"
            required
          />
          <p v-if="fieldErrors.jelszoUjra" class="field-error">{{ fieldErrors.jelszoUjra }}</p>
        </div>

        <button type="submit" class="btn btn-primary btn-submit" :disabled="isLoading">
          <span v-if="isLoading">Regisztráció...</span>
          <span v-else>REGISZTRÁCIÓ</span>
        </button>
      </form>

      <div class="auth-footer">
        <p>Már van fiókod? <router-link to="/login">Jelentkezz be!</router-link></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: calc(100vh - 160px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background-color: var(--color-bg);
}

.auth-card {
  width: 100%;
  max-width: 440px;
  padding: 36px 32px;
}

.auth-header {
  text-align: center;
  margin-bottom: 26px;
}

.auth-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background-color: var(--color-coral);
  color: #ffffff;
  font-size: 24px;
  font-weight: 800;
  margin-bottom: 12px;
}

.auth-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text-dark);
}

.auth-subtitle {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-top: 6px;
}

.form-control--error {
  border-color: var(--status-cancelled);
}

.field-error {
  margin-top: 6px;
  font-size: 13px;
  color: var(--status-cancelled-text);
}

.btn-submit {
  width: 100%;
  padding: 12px;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin-top: 8px;
}

.auth-footer {
  text-align: center;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--color-border);
  font-size: 14px;
  color: var(--color-text-muted);
}

.auth-footer a {
  color: var(--color-coral);
  font-weight: 600;
  text-decoration: none;
}

.auth-footer a:hover {
  text-decoration: underline;
}
</style>

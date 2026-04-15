<template>
  <div class="login-page">
    <div class="login-box">
      <h2>{{ $t('login.adminTitle') }}</h2>
      <el-form :model="form" :rules="rules" ref="loginForm" label-width="80px">
        <el-form-item :label="$t('login.username')" prop="username">
          <el-input v-model="form.username" :placeholder="$t('login.usernamePlaceholder')" />
        </el-form-item>
        <el-form-item :label="$t('login.password')" prop="password">
          <el-input v-model="form.password" type="password" :placeholder="$t('login.passwordPlaceholder')" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleLogin">{{ $t('login.submit') }}</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'AdminLogin',
  data() {
    return {
      loading: false,
      form: { username: '', password: '' },
      rules: {
        username: [{ required: true, message: this.$t('error.invalidForm'), trigger: 'blur' }],
        password: [{ required: true, message: this.$t('error.invalidForm'), trigger: 'blur' }],
      },
    }
  },
  methods: {
    ...mapActions('auth', ['login']),
    handleLogin() {
      this.$refs.loginForm.validate(async valid => {
        if (!valid) return
        this.loading = true
        try {
          await this.login({ ...this.form, isAdmin: true })
          this.$router.push('/admin')
        } catch (err) {
          this.$message.error(this.$t('login.failed'))
        } finally {
          this.loading = false
        }
      })
    },
  },
}
</script>

<style scoped>
.login-page { display: flex; justify-content: center; align-items: center; min-height: 100vh; }
.login-box { width: 400px; padding: 40px; border: 1px solid #eee; border-radius: 8px; }
</style>

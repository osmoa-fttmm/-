<template>
  <transition name="xt-feedback">
    <div v-if="visible" class="xt-feedback" @click="dismiss">
      <div class="xt-feedback__card" role="alert" aria-live="assertive" @click.stop>
        <!-- Success SVG -->
        <svg
          v-if="type === 'success'"
          class="xt-feedback__icon xt-feedback__icon--success"
          viewBox="0 0 52 52"
          aria-label="成功"
        >
          <circle
            class="xt-feedback__circle"
            cx="26"
            cy="26"
            r="25"
            fill="none"
            stroke="var(--feedback-success)"
            stroke-width="2"
          />
          <path
            class="xt-feedback__check"
            fill="none"
            stroke="var(--feedback-success)"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M14.1 27.2l7.1 7.2 16.7-16.8"
          />
        </svg>

        <!-- Error SVG -->
        <svg
          v-else
          class="xt-feedback__icon xt-feedback__icon--error"
          viewBox="0 0 52 52"
          aria-label="失败"
        >
          <circle
            class="xt-feedback__circle"
            cx="26"
            cy="26"
            r="25"
            fill="none"
            stroke="var(--feedback-error)"
            stroke-width="2"
          />
          <path
            class="xt-feedback__cross"
            fill="none"
            stroke="var(--feedback-error)"
            stroke-width="3"
            stroke-linecap="round"
            d="M17 17l18 18M35 17L17 35"
          />
        </svg>

        <p class="xt-feedback__message">{{ message }}</p>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: 'XtFeedback',
  data() {
    return {
      visible: false,
      type: 'success',
      message: '',
      timer: null
    }
  },
  beforeDestroy() {
    clearTimeout(this.timer)
  },
  methods: {
    show({ type = 'success', message = '', duration = 1500 } = {}) {
      this.type = type
      this.message = message
      this.visible = true
      clearTimeout(this.timer)
      if (duration > 0) {
        this.timer = setTimeout(() => {
          this.dismiss()
        }, duration)
      }
    },
    dismiss() {
      this.visible = false
      clearTimeout(this.timer)
    }
  }
}
</script>

<style lang="scss" scoped>
.xt-feedback {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--feedback-overlay, rgba(0, 0, 0, 0.35));
  backdrop-filter: blur(4px);

  &__card {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px 60px;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    animation: feedbackScaleIn 350ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  &__icon {
    width: 64px;
    height: 64px;
    margin-bottom: 16px;
  }

  &__circle {
    stroke-dasharray: 166;
    stroke-dashoffset: 166;
    animation: circleDraw 600ms cubic-bezier(0.65, 0, 0.35, 1) 200ms forwards;
  }

  &__check {
    stroke-dasharray: 48;
    stroke-dashoffset: 48;
    animation: checkmarkDraw 400ms cubic-bezier(0.65, 0, 0.35, 1) 500ms forwards;
  }

  &__cross {
    stroke-dasharray: 48;
    stroke-dashoffset: 48;
    animation: checkmarkDraw 400ms cubic-bezier(0.65, 0, 0.35, 1) 500ms forwards;
  }

  &__message {
    font-size: 16px;
    color: var(--text-primary, #1e293b);
    margin: 0;
    text-align: center;
  }
}

// Transition classes
.xt-feedback-enter-active {
  transition: opacity 250ms ease;
}

.xt-feedback-leave-active {
  transition: opacity 200ms ease;
}

.xt-feedback-enter,
.xt-feedback-leave-to {
  opacity: 0;
}
</style>

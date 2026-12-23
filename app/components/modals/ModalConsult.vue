<template>
  <div class="modal modal-consult">
    <div class="modal__close" type="button" aria-label="Закрыть" @click="closeModal">
      <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8.41992" y="10.2959" width="2.64654" height="26.4654" rx="1.32327" transform="rotate(-45 8.41992 10.2959)" fill="#145771"/>
      <rect x="10.291" y="29.0068" width="2.64654" height="26.4654" rx="1.32327" transform="rotate(-135 10.291 29.0068)" fill="#145771"/>
      </svg>

    </div>

    <h2 class="modal-consult__title">Хотите задать вопрос?</h2>
    <p class="modal-consult__text">Оставьте заявку, наши специалисты проконсультируют вас</p>

    <form class="modal-consult__form" @submit.prevent="submit">
      <div class="modal-consult__fields">
        <input
          v-model="name"
          class="modal-consult__input"
          type="text"
          name="name"
          placeholder="Ваше имя"
          autocomplete="name"
        >
        <input
          class="modal-consult__input"
          type="tel"
          name="phone"
          :placeholder="phonePlaceholder"
          inputmode="numeric"
          autocomplete="tel"
          maxlength="18"
          :value="phone"
          @input="onPhoneInput"
          @focus="onPhoneFocus"
          @blur="onPhoneBlur"
          @keydown="onPhoneKeydown"
        >
        <ButtonsBtnPill
          class="btn-pill--light modal-consult__submit"
          type="modal"
          title="Отправить заявку"
          :disabled="sending"
          @click="submit"
        />
      </div>

      <label class="modal-consult__policy">
        <input v-model="consent" class="form-check-input" type="checkbox">
        <span class="modal-consult__check" :class="{ 'is-checked': consent }" aria-hidden="true"></span>
        <p class="modal-consult__policy-text">
          Отправляя форму, я соглашаюсь с
          <NuxtLink to="/docs/polzovatelskoe-soglashenie" @click.stop>Пользовательским соглашением</NuxtLink>
          и даю согласие на обработку персональных данных в соответствии с
          <NuxtLink to="/docs/politika-konfidencialnosti" @click.stop>Политикой конфиденциальности</NuxtLink>
        </p>
      </label>

      <p v-if="error" class="modal-consult__error">{{ error }}</p>
    </form>
  </div>
</template>

<script setup>
const store = useCounterStore()
const { name, phone, consent, error, sending, phonePlaceholder, onPhoneInput, onPhoneFocus, onPhoneBlur, onPhoneKeydown, submit } = useFormRequest()

function closeModal() {
  store.activeModal = ''
}
</script>

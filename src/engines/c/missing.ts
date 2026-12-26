// Nomes que existem no mundo real, mas que este motor não simula. O código pode estar certo, então
// a resposta é "não suportado", dizendo o quê (ADR 0011).

const RULES: [RegExp, string][] = [
  [
    /^(cout|cin|cerr|endl|std|string|vector|class|template|namespace|using|new|delete|try|catch|public|private|this|virtual|operator)$/,
    "é de C++, e este exercício é em C",
  ],
  [
    /^String$/,
    "é a classe `String` do Arduino, que é C++. Aqui use texto de C: `char buf[32]` com `snprintf`",
  ],
  [
    /^(HAL_|LL_|__HAL_|MX_|hal_)/,
    "é da HAL da ST. A placa simulada se programa pelos registradores de `fsk32.h` ou pelas funções no estilo Arduino",
  ],
  [
    /^(gpio_|esp_|ledc_|adc1_|adc_oneshot|uart_|nvs_|ESP_|i2c_|spi_|timer_|rtc_|wifi_)/,
    "é do SDK de um fabricante (ESP-IDF, Pico SDK), que a placa simulada não tem",
  ],
  [
    /^(x(Task|Queue|Semaphore|Timer|EventGroup)|v(Task|Queue|Semaphore)|pd(MS_|TRUE|FALSE|PASS)|portMAX|k_(sleep|msleep|sem|thread|mutex))/,
    "é de um sistema operacional de tempo real, que este simulador não executa",
  ],
  [
    /^(DDR[A-L]|PORT[A-L]|PIN[A-L]|TCCR\w+|OCR\w+|TIMSK\d?|TIFR\d?|TCNT\d|ADMUX|ADCSR[AB]|UBRR\w+|UCSR\w+|UDR\d|SREG|sei|cli|ISR|_BV|PD\d|PB\d|PORTD\d)$/,
    "é um registrador ou macro do ATmega328P. A placa simulada tem o próprio mapa: veja `fsk32.h`",
  ],
  [
    /^(I2C\d|SPI\d|DMA\d?|CAN\d?|USB|FLASH|PWR|RTC|WWDG|DAC\d?|TIM(1|4|5|6|7|8|9|1\d)|USART[2-9]|UART\d|LPTIM\d|GPIO[D-K]|SCB|DWT|MPU|FPU|SYSCFG|AFIO)$/,
    "não existe na placa simulada, que tem só GPIOA a GPIOC, TIM2, TIM3, USART1, ADC1, EXTI, IWDG e SysTick",
  ],
  [
    /^(Wire|SPI|Servo|EEPROM|WiFi|LiquidCrystal|Serial[1-3]|BLE\w*|Preferences|SD)$/,
    "depende de um dispositivo que a placa simulada não tem",
  ],
  [
    /^(fopen|fclose|fread|fwrite|fseek|ftell|rewind|remove|rename|tmpfile|freopen|fscanf|fgetc|getc|opendir|open|close|read|write|lseek)$/,
    "mexe com arquivos, e este simulador não tem disco",
  ],
  [
    /^(fork|exec[lv]\w*|wait|waitpid|pipe|dup2?|kill|sleep|usleep|nanosleep|getpid|pthread_\w+|thrd_\w+|mtx_\w+|sem_\w+|socket|bind|listen|accept|connect|send|recv|select|poll|epoll_\w+|mmap|munmap|ioctl|system|getenv|signal|raise|sigaction)$/,
    "pede algo ao sistema operacional, e aqui não há um",
  ],
  [/^(setjmp|longjmp|jmp_buf)$/, "salta entre funções, e este simulador não faz isso"],
  [
    /^(arm_\w+|q7_t|q15_t|q31_t|float32_t|__SMLAD|__SSAT|__USAT)$/,
    "é da CMSIS-DSP ou uma instrução especial do ARM, que não é simulada aqui",
  ],
  [
    /^(wchar_t|wprintf|wcslen|mbstowcs|setlocale)$/,
    "é de texto largo (`wchar_t`), que não é simulado aqui",
  ],
  [
    /^(atexit|at_quick_exit|quick_exit|_Exit|aligned_alloc|posix_memalign|l{0,2}div(_t)?|strtold|mblen|mbtowc|wctomb|rand_r|drand48|random|srandom|vf?scanf|vsscanf|ungetc|v?asprintf|getline|getdelim|clearerr|dprintf|memccpy|mempcpy|memmem|bzero|bcopy|bcmp|stp?n?cpy|stpcpy|strcasestr|strchrnul|strndup|strsep|strcoll|strxfrm|strerror_r|strtoimax|strtoumax|imaxabs|imaxdiv|l?lrint[fl]?|llround[fl]?|ilogb[fl]?|logb[fl]?|erfc?[fl]?|[lt]gamma[fl]?|remainder[fl]?|remquo[fl]?|nextafter[fl]?|nexttoward[fl]?|fma[fl]?|nan[fl]?|frexpf|modff|isascii|toascii|(gm|local)time(_r)?|mktime|asctime(_r)?|ctime(_r)?|strftime|difftime|timespec_get|clock_gettime|max_align_t|wint_t|sig_atomic_t|ssize_t|atomic_\w+|fpclassify|isnormal|_Float(16|32|64|128)|__float128|__int128|_BitInt|_Decimal\d+|_Imaginary|__auto_type|__real__|__imag__|__label__)$/,
    "existe na biblioteca do C ou no gcc, mas este simulador ainda não tem",
  ],
  [/^(gets|scanf_s|strcpy_s|printf_s|fopen_s|_s)$/, "não faz parte do C11 que o gcc oferece"],
  [
    /^(TEST_ASSERT\w*|UNITY_\w+|RUN_TEST|CU_\w+|mock\w*)$/,
    "é de uma biblioteca de testes, que não está disponível aqui",
  ],
];

/** Por que este nome não funciona aqui, ou undefined se é só um nome desconhecido. */
export function missing(name: string, arduino: boolean): string | undefined {
  for (const [re, why] of RULES) if (re.test(name)) return `\`${name}\` ${why}.`;
  if (arduino && /^(EEPROM|analogReference|ledcWrite|ledcAttach\w*|ledcSetup)$/.test(name))
    return `\`${name}\` não é simulado nesta placa.`;
  return undefined;
}

// Parte de java.time que as aulas usam: LocalDate, LocalTime, LocalDateTime, Period, Duration e afins.
const r = String.raw;

const plusMinus = (cls: string, units: string): string =>
  units
    .split(" ")
    .map(
      (u) =>
        `public ${cls} minus${u}(long ${u.toLowerCase()}) { return plus${u}(-${u.toLowerCase()}); }`,
    )
    .join("\n    ");

export const TIME: Record<string, string> = {
  "java.time.temporal.TemporalUnit": r`public interface TemporalUnit { Duration getDuration(); long between(Temporal a, Temporal b); }`,
  "java.time.temporal.TemporalAmount": r`public interface TemporalAmount { Temporal addTo(Temporal t); }`,
  "java.time.temporal.TemporalAccessor": r`public interface TemporalAccessor { }`,
  "java.time.temporal.Temporal": r`public interface Temporal extends TemporalAccessor {
    Temporal plus(long amountToAdd, TemporalUnit unit);
    long until(Temporal endExclusive, TemporalUnit unit);
  }`,
  "java.time.chrono.ChronoLocalDate": r`public interface ChronoLocalDate extends Temporal, Comparable<ChronoLocalDate> { long toEpochDay(); }`,
  "java.time.chrono.ChronoLocalDateTime": r`public interface ChronoLocalDateTime<D extends ChronoLocalDate> extends Temporal, Comparable<ChronoLocalDateTime<?>> { }`,
  "java.time.temporal.ChronoUnit": r`public enum ChronoUnit implements TemporalUnit {
    NANOS("Nanos", 0, 1), MICROS("Micros", 0, 1000), MILLIS("Millis", 0, 1000000), SECONDS("Seconds", 1, 0), MINUTES("Minutes", 60, 0),
    HOURS("Hours", 3600, 0), HALF_DAYS("HalfDays", 43200, 0), DAYS("Days", 86400, 0), WEEKS("Weeks", 604800, 0), MONTHS("Months", 2629746, 0),
    YEARS("Years", 31556952, 0), DECADES("Decades", 315569520, 0), CENTURIES("Centuries", 3155695200L, 0);
    private final String n;
    private final Duration d;
    private ChronoUnit(String n, long s, int nanos) { this.n = n; d = Duration.ofSeconds(s, nanos); }
    public Duration getDuration() { return d; }
    public boolean isDateBased() { return compareTo(DAYS) >= 0; }
    public boolean isTimeBased() { return compareTo(DAYS) < 0; }
    public long between(Temporal temporal1Inclusive, Temporal temporal2Exclusive) { return temporal1Inclusive.until(temporal2Exclusive, this); }
    public String toString() { return n; }
  }`,
  "java.time.format.TextStyle": r`public enum TextStyle { FULL, FULL_STANDALONE, SHORT, SHORT_STANDALONE, NARROW, NARROW_STANDALONE }`,
  "java.time.DayOfWeek": r`public enum DayOfWeek implements java.time.temporal.TemporalAccessor {
    MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY;
    public static DayOfWeek of(int dayOfWeek) { if (dayOfWeek < 1 || dayOfWeek > 7) throw new DateTimeException("Invalid value for DayOfWeek: " + dayOfWeek); return values()[dayOfWeek - 1]; }
    public int getValue() { return ordinal() + 1; }
    public DayOfWeek plus(long days) { return values()[(int) Math.floorMod(ordinal() + days, 7L)]; }
    public DayOfWeek minus(long days) { return plus(-(days % 7)); }
    public String getDisplayName(java.time.format.TextStyle style, Locale locale) { return java.time.format.DateTimeFormatter.$name(locale, "D", ordinal(), style.name()); }
  }`,
  "java.time.Month": r`public enum Month implements java.time.temporal.TemporalAccessor {
    JANUARY, FEBRUARY, MARCH, APRIL, MAY, JUNE, JULY, AUGUST, SEPTEMBER, OCTOBER, NOVEMBER, DECEMBER;
    public static Month of(int month) { if (month < 1 || month > 12) throw new DateTimeException("Invalid value for MonthOfYear: " + month); return values()[month - 1]; }
    public int getValue() { return ordinal() + 1; }
    public Month plus(long months) { return values()[(int) Math.floorMod(ordinal() + months, 12L)]; }
    public Month minus(long months) { return plus(-(months % 12)); }
    public int length(boolean leapYear) { return this == FEBRUARY ? (leapYear ? 29 : 28) : this == APRIL || this == JUNE || this == SEPTEMBER || this == NOVEMBER ? 30 : 31; }
    public int minLength() { return length(false); }
    public int maxLength() { return length(true); }
    public String getDisplayName(java.time.format.TextStyle style, Locale locale) { return java.time.format.DateTimeFormatter.$name(locale, "M", ordinal(), style.name()); }
  }`,
  "java.time.Year": r`public final class Year {
    private Year() { }
    public static boolean isLeap(long year) { return ((year & 3) == 0) && ((year % 100) != 0 || (year % 400) == 0); }
  }`,
  "java.time.Period": r`public final class Period implements java.time.temporal.TemporalAmount, java.io.Serializable {
    public static final Period ZERO = new Period(0, 0, 0);
    private final int y, m, d;
    private Period(int y, int m, int d) { this.y = y; this.m = m; this.d = d; }
    public static Period of(int years, int months, int days) { return new Period(years, months, days); }
    public static Period ofYears(int years) { return of(years, 0, 0); }
    public static Period ofMonths(int months) { return of(0, months, 0); }
    public static Period ofWeeks(int weeks) { return of(0, 0, Math.multiplyExact(weeks, 7)); }
    public static Period ofDays(int days) { return of(0, 0, days); }
    public static Period between(LocalDate startDateInclusive, LocalDate endDateExclusive) { return startDateInclusive.until(endDateExclusive); }
    public int getYears() { return y; }
    public int getMonths() { return m; }
    public int getDays() { return d; }
    public boolean isZero() { return y == 0 && m == 0 && d == 0; }
    public boolean isNegative() { return y < 0 || m < 0 || d < 0; }
    public Period plusDays(long n) { return of(y, m, Math.toIntExact(d + n)); }
    public Period plusMonths(long n) { return of(y, Math.toIntExact(m + n), d); }
    public Period plusYears(long n) { return of(Math.toIntExact(y + n), m, d); }
    public Period negated() { return of(-y, -m, -d); }
    public Period normalized() { long t = toTotalMonths(); return of((int) (t / 12), (int) (t % 12), d); }
    public long toTotalMonths() { return y * 12L + m; }
    public java.time.temporal.Temporal addTo(java.time.temporal.Temporal t) {
      long n = toTotalMonths();
      if (n != 0) t = t.plus(n, java.time.temporal.ChronoUnit.MONTHS);
      if (d != 0) t = t.plus(d, java.time.temporal.ChronoUnit.DAYS);
      return t;
    }
    public boolean equals(Object obj) { return obj instanceof Period p && y == p.y && m == p.m && d == p.d; }
    public int hashCode() { return y + Integer.rotateLeft(m, 8) + Integer.rotateLeft(d, 16); }
    public String toString() { return isZero() ? "P0D" : "P" + (y != 0 ? y + "Y" : "") + (m != 0 ? m + "M" : "") + (d != 0 ? d + "D" : ""); }
  }`,
  "java.time.Duration": r`public final class Duration implements java.time.temporal.TemporalAmount, Comparable<Duration>, java.io.Serializable {
    public static final Duration ZERO = new Duration(0, 0);
    private final long s;
    private final int n;
    private Duration(long s, int n) { this.s = s; this.n = n; }
    public static Duration ofDays(long days) { return new Duration(Math.multiplyExact(days, 86400), 0); }
    public static Duration ofHours(long hours) { return new Duration(Math.multiplyExact(hours, 3600), 0); }
    public static Duration ofMinutes(long minutes) { return new Duration(Math.multiplyExact(minutes, 60), 0); }
    public static Duration ofSeconds(long seconds) { return new Duration(seconds, 0); }
    public static Duration ofSeconds(long seconds, long nanoAdjustment) { return new Duration(Math.addExact(seconds, Math.floorDiv(nanoAdjustment, 1000000000L)), (int) Math.floorMod(nanoAdjustment, 1000000000L)); }
    public static Duration ofMillis(long millis) { return ofSeconds(Math.floorDiv(millis, 1000L), Math.floorMod(millis, 1000L) * 1000000); }
    public static Duration ofNanos(long nanos) { return ofSeconds(0, nanos); }
    public static Duration between(java.time.temporal.Temporal startInclusive, java.time.temporal.Temporal endExclusive) {
      if (startInclusive instanceof LocalDate) throw new java.time.temporal.UnsupportedTemporalTypeException("Unsupported unit: Seconds");
      return ofNanos(startInclusive.until(endExclusive, java.time.temporal.ChronoUnit.NANOS));
    }
    public long getSeconds() { return s; }
    public int getNano() { return n; }
    public boolean isZero() { return s == 0 && n == 0; }
    public boolean isNegative() { return s < 0; }
    public boolean isPositive() { return (s | n) > 0; }
    public Duration plus(Duration duration) { return ofSeconds(Math.addExact(s, duration.s), (long) n + duration.n); }
    public Duration minus(Duration duration) { return ofSeconds(Math.subtractExact(s, duration.s), (long) n - duration.n); }
    public Duration plusDays(long d) { return plus(ofDays(d)); }
    public Duration plusHours(long h) { return plus(ofHours(h)); }
    public Duration plusMinutes(long m) { return plus(ofMinutes(m)); }
    public Duration plusSeconds(long x) { return plus(ofSeconds(x)); }
    public Duration plusMillis(long x) { return plus(ofMillis(x)); }
    public Duration minusMinutes(long m) { return minus(ofMinutes(m)); }
    public Duration minusSeconds(long x) { return minus(ofSeconds(x)); }
    public Duration multipliedBy(long k) { return ofSeconds(Math.multiplyExact(s, k), n * k); }
    public Duration negated() { return multipliedBy(-1); }
    public Duration abs() { return isNegative() ? negated() : this; }
    public long toDays() { return s / 86400; }
    public long toHours() { return s / 3600; }
    public long toMinutes() { return s / 60; }
    public long toSeconds() { return s; }
    public long toMillis() { long t = s, k = n; if (t < 0) { t = t + 1; k = k - 1000000000L; } return Math.addExact(Math.multiplyExact(t, 1000L), k / 1000000); }
    public long toNanos() { long t = s, k = n; if (t < 0) { t = t + 1; k = k - 1000000000L; } return Math.addExact(Math.multiplyExact(t, 1000000000L), k); }
    public long toDaysPart() { return s / 86400; }
    public int toHoursPart() { return (int) (toHours() % 24); }
    public int toMinutesPart() { return (int) (toMinutes() % 60); }
    public int toSecondsPart() { return (int) (s % 60); }
    public int toMillisPart() { return n / 1000000; }
    public java.time.temporal.Temporal addTo(java.time.temporal.Temporal t) {
      if (s != 0) t = t.plus(s, java.time.temporal.ChronoUnit.SECONDS);
      if (n != 0) t = t.plus(n, java.time.temporal.ChronoUnit.NANOS);
      return t;
    }
    public int compareTo(Duration otherDuration) { int c = Long.compare(s, otherDuration.s); return c != 0 ? c : n - otherDuration.n; }
    public boolean equals(Object other) { return other instanceof Duration d && s == d.s && n == d.n; }
    public int hashCode() { return ((int) (s ^ (s >>> 32))) + (51 * n); }
    public String toString() {
      if (isZero()) return "PT0S";
      long e = s;
      if (s < 0 && n > 0) e++;
      long h = e / 3600;
      int m = (int) ((e % 3600) / 60), x = (int) (e % 60);
      StringBuilder b = new StringBuilder("PT");
      if (h != 0) b.append(h).append('H');
      if (m != 0) b.append(m).append('M');
      if (x == 0 && n == 0 && b.length() > 2) return b.toString();
      if (s < 0 && n > 0) { if (x == 0) b.append("-0"); else b.append(x); } else b.append(x);
      if (n > 0) {
        String f = String.valueOf(s < 0 ? 2 * 1000000000L - n : n + 1000000000L).substring(1);
        while (f.endsWith("0")) f = f.substring(0, f.length() - 1);
        b.append('.').append(f);
      }
      return b.append('S').toString();
    }
  }`,
  "java.time.LocalDate": r`public final class LocalDate implements java.time.chrono.ChronoLocalDate, java.io.Serializable {
    public static final LocalDate EPOCH = new LocalDate(1970, 1, 1);
    public static final LocalDate MIN = new LocalDate(-999999999, 1, 1);
    public static final LocalDate MAX = new LocalDate(999999999, 12, 31);
    private final int y, m, d;
    private LocalDate(int y, int m, int d) { this.y = y; this.m = m; this.d = d; }
    public static LocalDate now() { return ofEpochDay(Math.floorDiv(System.currentTimeMillis(), 86400000L)); }
    public static LocalDate of(int year, Month month, int dayOfMonth) { return of(year, month.getValue(), dayOfMonth); }
    public static LocalDate of(int year, int month, int dayOfMonth) {
      if (month < 1 || month > 12) throw new DateTimeException("Invalid value for MonthOfYear (valid values 1 - 12): " + month);
      if (dayOfMonth < 1 || dayOfMonth > 31) throw new DateTimeException("Invalid value for DayOfMonth (valid values 1 - 28/31): " + dayOfMonth);
      if (dayOfMonth > $len(year, month)) {
        if (dayOfMonth == 29) throw new DateTimeException("Invalid date 'February 29' as '" + year + "' is not a leap year");
        throw new DateTimeException("Invalid date '" + Month.of(month).name() + " " + dayOfMonth + "'");
      }
      return new LocalDate(year, month, dayOfMonth);
    }
    static int $len(long y, int m) { return Month.of(m).length(Year.isLeap(y)); }
    public static LocalDate ofYearDay(int year, int dayOfYear) {
      if (dayOfYear < 1 || dayOfYear > 366) throw new DateTimeException("Invalid value for DayOfYear (valid values 1 - 365/366): " + dayOfYear);
      if (dayOfYear == 366 && !Year.isLeap(year)) throw new DateTimeException("Invalid date 'DayOfYear 366' as '" + year + "' is not a leap year");
      return new LocalDate(year, 1, 1).plusDays(dayOfYear - 1);
    }
    public static LocalDate ofEpochDay(long epochDay) {
      long z = epochDay + 719468;
      long era = Math.floorDiv(z, 146097L);
      long doe = z - era * 146097;
      long yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
      long doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
      long mp = (5 * doy + 2) / 153;
      int m = (int) (mp < 10 ? mp + 3 : mp - 9);
      return new LocalDate((int) (yoe + era * 400 + (m <= 2 ? 1 : 0)), m, (int) (doy - (153 * mp + 2) / 5 + 1));
    }
    public long toEpochDay() {
      long q = m <= 2 ? y - 1L : y;
      long era = Math.floorDiv(q, 400L);
      long yoe = q - era * 400;
      long doy = (153 * (m + (m > 2 ? -3 : 9)) + 2) / 5 + d - 1;
      return era * 146097 + yoe * 365 + yoe / 4 - yoe / 100 + doy - 719468;
    }
    public static LocalDate parse(CharSequence text) { return parse(text, java.time.format.DateTimeFormatter.ISO_LOCAL_DATE); }
    public static LocalDate parse(CharSequence text, java.time.format.DateTimeFormatter formatter) { return formatter.$parse(text.toString()).$date(text); }
    public int getYear() { return y; }
    public int getMonthValue() { return m; }
    public Month getMonth() { return Month.of(m); }
    public int getDayOfMonth() { return d; }
    public int getDayOfYear() { return (int) (toEpochDay() - new LocalDate(y, 1, 1).toEpochDay()) + 1; }
    public DayOfWeek getDayOfWeek() { return DayOfWeek.of((int) Math.floorMod(toEpochDay() + 3, 7L) + 1); }
    public boolean isLeapYear() { return Year.isLeap(y); }
    public int lengthOfMonth() { return $len(y, m); }
    public int lengthOfYear() { return isLeapYear() ? 366 : 365; }
    public LocalDate withYear(int year) { return new LocalDate(year, m, Math.min(d, $len(year, m))); }
    public LocalDate withMonth(int month) {
      if (month < 1 || month > 12) throw new DateTimeException("Invalid value for MonthOfYear (valid values 1 - 12): " + month);
      return new LocalDate(y, month, Math.min(d, $len(y, month)));
    }
    public LocalDate withDayOfMonth(int dayOfMonth) { return of(y, m, dayOfMonth); }
    public LocalDate withDayOfYear(int dayOfYear) { return ofYearDay(y, dayOfYear); }
    public LocalDate plusYears(long years) { return years == 0 ? this : withYear(Math.toIntExact(y + years)); }
    public LocalDate plusMonths(long months) {
      if (months == 0) return this;
      long t = y * 12L + (m - 1) + months;
      int ny = (int) Math.floorDiv(t, 12L), nm = (int) Math.floorMod(t, 12L) + 1;
      return new LocalDate(ny, nm, Math.min(d, $len(ny, nm)));
    }
    public LocalDate plusWeeks(long weeks) { return plusDays(Math.multiplyExact(weeks, 7)); }
    public LocalDate plusDays(long days) { return days == 0 ? this : ofEpochDay(toEpochDay() + days); }
    ${plusMinus("LocalDate", "Years Months Weeks Days")}
    public LocalDate plus(java.time.temporal.TemporalAmount amountToAdd) {
      if (amountToAdd instanceof Period p) return plusMonths(p.toTotalMonths()).plusDays(p.getDays());
      return (LocalDate) amountToAdd.addTo(this);
    }
    public LocalDate minus(java.time.temporal.TemporalAmount amountToSubtract) {
      if (amountToSubtract instanceof Period p) return plusMonths(-p.toTotalMonths()).plusDays(-p.getDays());
      return (LocalDate) ((Duration) amountToSubtract).negated().addTo(this);
    }
    static java.time.temporal.UnsupportedTemporalTypeException $no(java.time.temporal.TemporalUnit u) { return new java.time.temporal.UnsupportedTemporalTypeException("Unsupported unit: " + u); }
    public LocalDate plus(long amountToAdd, java.time.temporal.TemporalUnit unit) {
      return switch ((java.time.temporal.ChronoUnit) unit) {
        case DAYS -> plusDays(amountToAdd);
        case WEEKS -> plusWeeks(amountToAdd);
        case MONTHS -> plusMonths(amountToAdd);
        case YEARS -> plusYears(amountToAdd);
        case DECADES -> plusYears(Math.multiplyExact(amountToAdd, 10));
        case CENTURIES -> plusYears(Math.multiplyExact(amountToAdd, 100));
        default -> throw $no(unit);
      };
    }
    public LocalDate minus(long amountToSubtract, java.time.temporal.TemporalUnit unit) { return plus(-amountToSubtract, unit); }
    private long $months(LocalDate e) { long a = (y * 12L + m - 1) * 32L + d, b = (e.y * 12L + e.m - 1) * 32L + e.d; return (b - a) / 32; }
    public long until(java.time.temporal.Temporal endExclusive, java.time.temporal.TemporalUnit unit) {
      LocalDate e = endExclusive instanceof LocalDateTime t ? t.toLocalDate() : (LocalDate) endExclusive;
      long n = e.toEpochDay() - toEpochDay();
      return switch ((java.time.temporal.ChronoUnit) unit) {
        case DAYS -> n;
        case WEEKS -> n / 7;
        case MONTHS -> $months(e);
        case YEARS -> $months(e) / 12;
        case DECADES -> $months(e) / 120;
        case CENTURIES -> $months(e) / 1200;
        default -> throw $no(unit);
      };
    }
    public Period until(java.time.chrono.ChronoLocalDate endDateExclusive) {
      LocalDate e = (LocalDate) endDateExclusive;
      long t = (e.y * 12L + e.m) - (y * 12L + m);
      int days = e.d - d;
      if (t > 0 && days < 0) { t--; days = (int) (e.toEpochDay() - plusMonths(t).toEpochDay()); }
      else if (t < 0 && days > 0) { t++; days -= e.lengthOfMonth(); }
      return Period.of((int) (t / 12), (int) (t % 12), days);
    }
    public Stream<LocalDate> datesUntil(LocalDate endExclusive) {
      long a = toEpochDay(), b = endExclusive.toEpochDay();
      if (b < a) throw new IllegalArgumentException(endExclusive + " < " + this);
      return java.util.stream.LongStream.range(a, b).mapToObj(x -> LocalDate.ofEpochDay(x));
    }
    public String format(java.time.format.DateTimeFormatter formatter) { return formatter.format(this); }
    public LocalDateTime atStartOfDay() { return LocalDateTime.of(this, LocalTime.MIDNIGHT); }
    public LocalDateTime atTime(int hour, int minute) { return LocalDateTime.of(this, LocalTime.of(hour, minute)); }
    public LocalDateTime atTime(LocalTime time) { return LocalDateTime.of(this, time); }
    public int compareTo(java.time.chrono.ChronoLocalDate other) { LocalDate o = (LocalDate) other; int c = y - o.y; if (c == 0) { c = m - o.m; if (c == 0) c = d - o.d; } return c; }
    public boolean isAfter(java.time.chrono.ChronoLocalDate other) { return compareTo(other) > 0; }
    public boolean isBefore(java.time.chrono.ChronoLocalDate other) { return compareTo(other) < 0; }
    public boolean isEqual(java.time.chrono.ChronoLocalDate other) { return compareTo(other) == 0; }
    public boolean equals(Object obj) { return obj instanceof LocalDate o && compareTo(o) == 0; }
    public int hashCode() { return (y & 0xFFFFF800) ^ ((y << 11) + (m << 6) + d); }
    static String $2(int n) { return n < 10 ? "0" + n : "" + n; }
    public String toString() {
      int a = Math.abs(y);
      String s = a < 1000 ? (y < 0 ? "-" : "") + ("" + (a + 10000)).substring(1) : (y > 9999 ? "+" : "") + y;
      return s + "-" + $2(m) + "-" + $2(d);
    }
  }`,
  "java.time.LocalTime": r`public final class LocalTime implements java.time.temporal.Temporal, Comparable<LocalTime>, java.io.Serializable {
    public static final LocalTime MIDNIGHT = new LocalTime(0, 0, 0, 0);
    public static final LocalTime MIN = MIDNIGHT;
    public static final LocalTime NOON = new LocalTime(12, 0, 0, 0);
    public static final LocalTime MAX = new LocalTime(23, 59, 59, 999999999);
    private final int h, m, s, n;
    private LocalTime(int h, int m, int s, int n) { this.h = h; this.m = m; this.s = s; this.n = n; }
    public static LocalTime now() { return ofNanoOfDay(Math.floorMod(System.currentTimeMillis(), 86400000L) * 1000000); }
    public static LocalTime of(int hour, int minute) { return of(hour, minute, 0, 0); }
    public static LocalTime of(int hour, int minute, int second) { return of(hour, minute, second, 0); }
    private static void $chk(String f, int v, int max) { if (v < 0 || v > max) throw new DateTimeException("Invalid value for " + f + " (valid values 0 - " + max + "): " + v); }
    public static LocalTime of(int hour, int minute, int second, int nanoOfSecond) {
      $chk("HourOfDay", hour, 23); $chk("MinuteOfHour", minute, 59); $chk("SecondOfMinute", second, 59); $chk("NanoOfSecond", nanoOfSecond, 999999999);
      return new LocalTime(hour, minute, second, nanoOfSecond);
    }
    public static LocalTime ofSecondOfDay(long secondOfDay) { return ofNanoOfDay(secondOfDay * 1000000000L); }
    public static LocalTime ofNanoOfDay(long t) { long x = t / 1000000000L; return new LocalTime((int) (x / 3600), (int) (x / 60 % 60), (int) (x % 60), (int) (t % 1000000000L)); }
    public static LocalTime parse(CharSequence text) { return parse(text, java.time.format.DateTimeFormatter.ISO_LOCAL_TIME); }
    public static LocalTime parse(CharSequence text, java.time.format.DateTimeFormatter formatter) { return formatter.$parse(text.toString()).$time(text); }
    public int getHour() { return h; }
    public int getMinute() { return m; }
    public int getSecond() { return s; }
    public int getNano() { return n; }
    public LocalTime withHour(int hour) { return of(hour, m, s, n); }
    public LocalTime withMinute(int minute) { return of(h, minute, s, n); }
    public LocalTime withSecond(int second) { return of(h, m, second, n); }
    public LocalTime withNano(int nanoOfSecond) { return of(h, m, s, nanoOfSecond); }
    public int toSecondOfDay() { return h * 3600 + m * 60 + s; }
    public long toNanoOfDay() { return toSecondOfDay() * 1000000000L + n; }
    public LocalTime plusHours(long hours) { return plusNanos(hours % 24 * 3600000000000L); }
    public LocalTime plusMinutes(long minutes) { return plusNanos(minutes % 1440 * 60000000000L); }
    public LocalTime plusSeconds(long seconds) { return plusNanos(seconds % 86400 * 1000000000L); }
    public LocalTime plusNanos(long nanos) { return nanos == 0 ? this : ofNanoOfDay(Math.floorMod(toNanoOfDay() + nanos % 86400000000000L, 86400000000000L)); }
    ${plusMinus("LocalTime", "Hours Minutes Seconds Nanos")}
    static long $nanos(java.time.temporal.TemporalUnit u) {
      java.time.temporal.ChronoUnit c = (java.time.temporal.ChronoUnit) u;
      if (!c.isTimeBased()) throw LocalDate.$no(u);
      return c.getDuration().toNanos();
    }
    public LocalTime plus(long amountToAdd, java.time.temporal.TemporalUnit unit) { long k = $nanos(unit); return plusNanos(amountToAdd % (86400000000000L / k) * k); }
    public LocalTime plus(java.time.temporal.TemporalAmount amountToAdd) { return (LocalTime) amountToAdd.addTo(this); }
    public LocalTime minus(java.time.temporal.TemporalAmount amountToSubtract) { return (LocalTime) ((Duration) amountToSubtract).negated().addTo(this); }
    public long until(java.time.temporal.Temporal endExclusive, java.time.temporal.TemporalUnit unit) {
      LocalTime e = endExclusive instanceof LocalDateTime t ? t.toLocalTime() : (LocalTime) endExclusive;
      return (e.toNanoOfDay() - toNanoOfDay()) / $nanos(unit);
    }
    public LocalDateTime atDate(LocalDate date) { return LocalDateTime.of(date, this); }
    public String format(java.time.format.DateTimeFormatter formatter) { return formatter.format(this); }
    public int compareTo(LocalTime other) { return Long.compare(toNanoOfDay(), other.toNanoOfDay()); }
    public boolean isAfter(LocalTime other) { return compareTo(other) > 0; }
    public boolean isBefore(LocalTime other) { return compareTo(other) < 0; }
    public boolean equals(Object obj) { return obj instanceof LocalTime o && compareTo(o) == 0; }
    public int hashCode() { return Long.hashCode(toNanoOfDay()); }
    public String toString() {
      String r = LocalDate.$2(h) + ":" + LocalDate.$2(m);
      if (s > 0 || n > 0) {
        r += ":" + LocalDate.$2(s);
        if (n > 0) {
          if (n % 1000000 == 0) r += "." + ("" + (n / 1000000 + 1000)).substring(1);
          else if (n % 1000 == 0) r += "." + ("" + (n / 1000 + 1000000)).substring(1);
          else r += "." + ("" + (n + 1000000000)).substring(1);
        }
      }
      return r;
    }
  }`,
  "java.time.LocalDateTime": r`public final class LocalDateTime implements java.time.chrono.ChronoLocalDateTime<LocalDate>, java.io.Serializable {
    private final LocalDate d;
    private final LocalTime t;
    private LocalDateTime(LocalDate d, LocalTime t) { this.d = d; this.t = t; }
    public static LocalDateTime now() { return of(LocalDate.now(), LocalTime.now()); }
    public static LocalDateTime of(LocalDate date, LocalTime time) { return new LocalDateTime(Objects.requireNonNull(date, "date"), Objects.requireNonNull(time, "time")); }
    public static LocalDateTime of(int year, int month, int dayOfMonth, int hour, int minute) { return of(LocalDate.of(year, month, dayOfMonth), LocalTime.of(hour, minute)); }
    public static LocalDateTime of(int year, int month, int dayOfMonth, int hour, int minute, int second) { return of(LocalDate.of(year, month, dayOfMonth), LocalTime.of(hour, minute, second)); }
    public static LocalDateTime of(int year, Month month, int dayOfMonth, int hour, int minute) { return of(LocalDate.of(year, month, dayOfMonth), LocalTime.of(hour, minute)); }
    public static LocalDateTime parse(CharSequence text) { return parse(text, java.time.format.DateTimeFormatter.ISO_LOCAL_DATE_TIME); }
    public static LocalDateTime parse(CharSequence text, java.time.format.DateTimeFormatter formatter) {
      java.time.format.DateTimeFormatter.$P p = formatter.$parse(text.toString());
      return of(p.$date(text), p.$time(text));
    }
    public LocalDate toLocalDate() { return d; }
    public LocalTime toLocalTime() { return t; }
    public int getYear() { return d.getYear(); }
    public int getMonthValue() { return d.getMonthValue(); }
    public Month getMonth() { return d.getMonth(); }
    public int getDayOfMonth() { return d.getDayOfMonth(); }
    public int getDayOfYear() { return d.getDayOfYear(); }
    public DayOfWeek getDayOfWeek() { return d.getDayOfWeek(); }
    public int getHour() { return t.getHour(); }
    public int getMinute() { return t.getMinute(); }
    public int getSecond() { return t.getSecond(); }
    public int getNano() { return t.getNano(); }
    public LocalDateTime withHour(int hour) { return of(d, t.withHour(hour)); }
    public LocalDateTime withMinute(int minute) { return of(d, t.withMinute(minute)); }
    public LocalDateTime withSecond(int second) { return of(d, t.withSecond(second)); }
    public LocalDateTime withDayOfMonth(int dayOfMonth) { return of(d.withDayOfMonth(dayOfMonth), t); }
    public LocalDateTime withMonth(int month) { return of(d.withMonth(month), t); }
    public LocalDateTime withYear(int year) { return of(d.withYear(year), t); }
    public LocalDateTime plusYears(long years) { return of(d.plusYears(years), t); }
    public LocalDateTime plusMonths(long months) { return of(d.plusMonths(months), t); }
    public LocalDateTime plusWeeks(long weeks) { return of(d.plusWeeks(weeks), t); }
    public LocalDateTime plusDays(long days) { return of(d.plusDays(days), t); }
    public LocalDateTime plusHours(long hours) { return plusSeconds(Math.multiplyExact(hours, 3600)); }
    public LocalDateTime plusMinutes(long minutes) { return plusSeconds(Math.multiplyExact(minutes, 60)); }
    public LocalDateTime plusSeconds(long seconds) {
      long x = t.toSecondOfDay() + seconds;
      return of(d.plusDays(Math.floorDiv(x, 86400L)), LocalTime.ofNanoOfDay(Math.floorMod(x, 86400L) * 1000000000L + t.getNano()));
    }
    public LocalDateTime plusNanos(long nanos) {
      long x = t.toNanoOfDay() + nanos;
      return of(d.plusDays(Math.floorDiv(x, 86400000000000L)), LocalTime.ofNanoOfDay(Math.floorMod(x, 86400000000000L)));
    }
    ${plusMinus("LocalDateTime", "Years Months Weeks Days Hours Minutes Seconds Nanos")}
    public LocalDateTime plus(long amountToAdd, java.time.temporal.TemporalUnit unit) {
      java.time.temporal.ChronoUnit u = (java.time.temporal.ChronoUnit) unit;
      if (u.isDateBased()) return of(d.plus(amountToAdd, unit), t);
      return u == java.time.temporal.ChronoUnit.HALF_DAYS || u.compareTo(java.time.temporal.ChronoUnit.SECONDS) >= 0
        ? plusSeconds(Math.multiplyExact(amountToAdd, u.getDuration().getSeconds()))
        : plusNanos(Math.multiplyExact(amountToAdd, LocalTime.$nanos(unit)));
    }
    public LocalDateTime minus(long amountToSubtract, java.time.temporal.TemporalUnit unit) { return plus(-amountToSubtract, unit); }
    public LocalDateTime plus(java.time.temporal.TemporalAmount amountToAdd) { return (LocalDateTime) amountToAdd.addTo(this); }
    public LocalDateTime minus(java.time.temporal.TemporalAmount amountToSubtract) {
      if (amountToSubtract instanceof Period p) return (LocalDateTime) p.negated().addTo(this);
      return (LocalDateTime) ((Duration) amountToSubtract).negated().addTo(this);
    }
    public long until(java.time.temporal.Temporal endExclusive, java.time.temporal.TemporalUnit unit) {
      LocalDateTime e = (LocalDateTime) endExclusive;
      java.time.temporal.ChronoUnit u = (java.time.temporal.ChronoUnit) unit;
      if (u.isDateBased()) {
        LocalDate x = e.d;
        if (x.isAfter(d) && e.t.isBefore(t)) x = x.minusDays(1);
        else if (x.isBefore(d) && e.t.isAfter(t)) x = x.plusDays(1);
        return d.until(x, unit);
      }
      long k = LocalTime.$nanos(unit);
      long days = e.d.toEpochDay() - d.toEpochDay(), rest = e.t.toNanoOfDay() - t.toNanoOfDay();
      if (days > 0 && rest < 0) { days--; rest += 86400000000000L; }
      else if (days < 0 && rest > 0) { days++; rest -= 86400000000000L; }
      return Math.addExact(Math.multiplyExact(days, 86400000000000L / k), rest / k);
    }
    public String format(java.time.format.DateTimeFormatter formatter) { return formatter.format(this); }
    public int compareTo(java.time.chrono.ChronoLocalDateTime<?> other) { LocalDateTime o = (LocalDateTime) other; int c = d.compareTo(o.d); return c != 0 ? c : t.compareTo(o.t); }
    public boolean isAfter(java.time.chrono.ChronoLocalDateTime<?> other) { return compareTo(other) > 0; }
    public boolean isBefore(java.time.chrono.ChronoLocalDateTime<?> other) { return compareTo(other) < 0; }
    public boolean isEqual(java.time.chrono.ChronoLocalDateTime<?> other) { return compareTo(other) == 0; }
    public boolean equals(Object obj) { return obj instanceof LocalDateTime o && compareTo(o) == 0; }
    public int hashCode() { return d.hashCode() ^ t.hashCode(); }
    public String toString() { return d + "T" + t; }
  }`,
  "java.time.format.DateTimeFormatter": r`public final class DateTimeFormatter {
    public static final DateTimeFormatter ISO_LOCAL_DATE = new DateTimeFormatter("yyyy-MM-dd", null, 1);
    public static final DateTimeFormatter ISO_DATE = ISO_LOCAL_DATE;
    public static final DateTimeFormatter ISO_LOCAL_TIME = new DateTimeFormatter("HH:mm[:ss]", null, 2);
    public static final DateTimeFormatter ISO_LOCAL_DATE_TIME = new DateTimeFormatter("yyyy-MM-dd'T'HH:mm[:ss]", null, 3);
    private final String p;
    private final Locale l;
    private final int iso;
    private DateTimeFormatter(String p, Locale l, int iso) { this.p = p; this.l = l; this.iso = iso; }
    public static DateTimeFormatter ofPattern(String pattern) { return ofPattern(pattern, null); }
    public static DateTimeFormatter ofPattern(String pattern, Locale locale) { $check(pattern); return new DateTimeFormatter(pattern, locale, 0); }
    private static native void $check(String p);
    private static native String $fmt(String p, String lang, int[] f);
    static native String $nameOf(String lang, String kind, int i, String style);
    private static native int[] $read(String p, String s, boolean iso);
    public static String $name(Locale l, String kind, int i, String style) { return $nameOf(l.getLanguage(), kind, i, style); }
    public DateTimeFormatter withLocale(Locale locale) { return new DateTimeFormatter(p, locale, iso); }
    public String format(java.time.temporal.TemporalAccessor temporal) {
      LocalDate d = temporal instanceof LocalDate x ? x : temporal instanceof LocalDateTime y ? y.toLocalDate() : null;
      LocalTime t = temporal instanceof LocalTime x ? x : temporal instanceof LocalDateTime y ? y.toLocalTime() : null;
      if (iso != 0) {
        if ((iso & 1) != 0 && d == null) throw new java.time.temporal.UnsupportedTemporalTypeException("Unsupported field: Year");
        if ((iso & 2) != 0 && t == null) throw new java.time.temporal.UnsupportedTemporalTypeException("Unsupported field: HourOfDay");
        String c = t == null ? "" : t.getSecond() == 0 && t.getNano() == 0 ? t + ":00" : t.toString();
        return iso == 1 ? d.toString() : iso == 2 ? c : d + "T" + c;
      }
      int[] f = new int[10];
      if (d != null) { f[0] = 1; f[1] = d.getYear(); f[2] = d.getMonthValue(); f[3] = d.getDayOfMonth(); f[4] = d.getDayOfWeek().getValue(); f[9] = d.getDayOfYear(); }
      if (t != null) { f[0] |= 2; f[5] = t.getHour(); f[6] = t.getMinute(); f[7] = t.getSecond(); f[8] = t.getNano(); }
      return $fmt(p, l == null ? "en" : l.getLanguage(), f);
    }
    public $P $parse(String s) {
      int[] f = $read(p, s, iso != 0);
      if (f[0] >= 0) throw new DateTimeParseException("Text '" + s + "' could not be parsed" + (f[1] == 1 ? ", unparsed text found" : "") + " at index " + f[0], s, f[0]);
      return new $P(f, iso != 0);
    }
    public static class $P {
      final int[] f;
      final boolean strict;
      $P(int[] f, boolean strict) { this.f = f; this.strict = strict; }
      static DateTimeParseException $bad(CharSequence s, String why, RuntimeException c) { return new DateTimeParseException("Text '" + s + "' could not be parsed: " + why, s, 0, c); }
      public LocalDate $date(CharSequence s) {
        if ((f[1] & 1) == 0) throw $bad(s, "Unable to obtain LocalDate from TemporalAccessor", null);
        try {
          LocalDate x = LocalDate.of(f[2], f[3], 1);
          if (!strict && f[4] >= 1 && f[4] <= 31) return x.withDayOfMonth(Math.min(f[4], x.lengthOfMonth()));
          return LocalDate.of(f[2], f[3], f[4]);
        } catch (DateTimeException e) { throw $bad(s, e.getMessage(), e); }
      }
      public LocalTime $time(CharSequence s) {
        if ((f[1] & 2) == 0) throw $bad(s, "Unable to obtain LocalTime from TemporalAccessor", null);
        try { return LocalTime.of(f[5], f[6], f[7], f[8]); } catch (DateTimeException e) { throw $bad(s, e.getMessage(), e); }
      }
    }
  }`,
};

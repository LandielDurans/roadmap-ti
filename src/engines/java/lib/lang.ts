// java.lang e java.io, escritos em Java para o próprio motor. `native` aponta para natives.ts.
const r = String.raw;

const exc = (name: string, sup: string, ctors = "smct"): string => {
  let t = `public class ${name} extends ${sup} { `;
  if (ctors.includes("s")) t += `public ${name}() { super(); } `;
  if (ctors.includes("m")) t += `public ${name}(String message) { super(message); } `;
  if (ctors.includes("t"))
    t += `public ${name}(String message, Throwable cause) { super(message, cause); } `;
  if (ctors.includes("c")) t += `public ${name}(Throwable cause) { super(cause); } `;
  return `${t}}`;
};

/** Métodos comuns aos wrappers de inteiros. */
const conv = r`
  public byte byteValue() { return (byte) $v(); }
  public short shortValue() { return (short) $v(); }
  public int intValue() { return (int) $v(); }
  public long longValue() { return (long) $v(); }
  public float floatValue() { return (float) $v(); }
  public double doubleValue() { return (double) $v(); }
`;

export const LANG: Record<string, string> = {
  "java.lang.Object": r`public class Object {
    public Object() { }
    public final native Class<?> getClass();
    public native int hashCode();
    public boolean equals(Object obj) { return this == obj; }
    protected native Object clone() throws CloneNotSupportedException;
    public String toString() { return getClass().getName() + "@" + Integer.toHexString(hashCode()); }
  }`,
  "java.lang.String": r`public final class String implements java.io.Serializable, Comparable<String>, CharSequence {
    public static final Comparator<String> CASE_INSENSITIVE_ORDER = (a, b) -> a.compareToIgnoreCase(b);
    public String() { }
    public String(String original) { }
    public String(char[] value) { }
    public String(char[] value, int offset, int count) { }
    public String(StringBuilder builder) { }
    static native String $new();
    static native String $new(String o);
    static native String $new(char[] v);
    static native String $new(char[] v, int o, int n);
    static String $new(StringBuilder b) { return b.toString(); }
    public native int length();
    public native boolean isEmpty();
    public native char charAt(int index);
    public native int codePointAt(int index);
    public native boolean equals(Object anObject);
    public native boolean equalsIgnoreCase(String anotherString);
    public native int compareTo(String anotherString);
    public native int compareToIgnoreCase(String str);
    public boolean contentEquals(CharSequence cs) { return equals(cs.toString()); }
    public native boolean startsWith(String prefix, int toffset);
    public native boolean startsWith(String prefix);
    public native boolean endsWith(String suffix);
    public native int hashCode();
    public native int indexOf(int ch);
    public native int indexOf(int ch, int fromIndex);
    public native int lastIndexOf(int ch);
    public native int lastIndexOf(int ch, int fromIndex);
    public native int indexOf(String str);
    public native int indexOf(String str, int fromIndex);
    public native int lastIndexOf(String str);
    public native int lastIndexOf(String str, int fromIndex);
    public native String substring(int beginIndex);
    public native String substring(int beginIndex, int endIndex);
    public CharSequence subSequence(int beginIndex, int endIndex) { return substring(beginIndex, endIndex); }
    public native String concat(String str);
    public native String replace(char oldChar, char newChar);
    public native boolean matches(String regex);
    public boolean contains(CharSequence s) { return indexOf(s.toString()) >= 0; }
    public native String replaceFirst(String regex, String replacement);
    public native String replaceAll(String regex, String replacement);
    public String replace(CharSequence target, CharSequence replacement) { return $replace(target.toString(), replacement.toString()); }
    private native String $replace(String a, String b);
    public native String[] split(String regex, int limit);
    public native String[] split(String regex);
    public static String join(CharSequence delimiter, CharSequence... elements) {
      StringJoiner j = new StringJoiner(delimiter);
      for (CharSequence c : elements) j.add(c);
      return j.toString();
    }
    public static String join(CharSequence delimiter, Iterable<? extends CharSequence> elements) {
      StringJoiner j = new StringJoiner(delimiter);
      for (CharSequence c : elements) j.add(c);
      return j.toString();
    }
    public native String toLowerCase();
    public native String toUpperCase();
    public String toLowerCase(Locale locale) { return toLowerCase(); }
    public String toUpperCase(Locale locale) { return toUpperCase(); }
    public native String trim();
    public native String strip();
    public native String stripLeading();
    public native String stripTrailing();
    public native boolean isBlank();
    public Stream<String> lines() { return Arrays.stream($lines()); }
    private native String[] $lines();
    public native String indent(int n);
    public native String stripIndent();
    public native String translateEscapes();
    public <R> R transform(Function<? super String, ? extends R> f) { return f.apply(this); }
    public IntStream chars() { return Arrays.stream($chars()); }
    public IntStream codePoints() { return Arrays.stream($cps()); }
    private native int[] $chars();
    private native int[] $cps();
    public String toString() { return this; }
    public native char[] toCharArray();
    public static String format(String format, Object... args) { return Locale.$format(null, format, args); }
    public static String format(Locale l, String format, Object... args) { return Locale.$format(l, format, args); }
    public String formatted(Object... args) { return Locale.$format(null, this, args); }
    public static String valueOf(Object obj) { return (obj == null) ? "null" : obj.toString(); }
    public static native String valueOf(char[] data);
    public static native String valueOf(char[] data, int offset, int count);
    public static String copyValueOf(char[] data) { return valueOf(data); }
    public static String valueOf(boolean b) { return b ? "true" : "false"; }
    public static native String valueOf(char c);
    public static String valueOf(int i) { return "" + i; }
    public static String valueOf(long l) { return "" + l; }
    public static String valueOf(float f) { return "" + f; }
    public static String valueOf(double d) { return "" + d; }
    public native String intern();
    public native String repeat(int count);
    public int codePointCount(int beginIndex, int endIndex) { return substring(beginIndex, endIndex).$cps().length; }
    public boolean regionMatches(int toffset, String other, int ooffset, int len) { return regionMatches(false, toffset, other, ooffset, len); }
    public boolean regionMatches(boolean ignoreCase, int toffset, String other, int ooffset, int len) {
      if (ooffset < 0 || toffset < 0 || toffset > (long) length() - len || ooffset > (long) other.length() - len) return false;
      if (len <= 0) return true;
      String a = substring(toffset, toffset + len), b = other.substring(ooffset, ooffset + len);
      return ignoreCase ? a.equalsIgnoreCase(b) : a.equals(b);
    }
    public static String copyValueOf(char[] data, int offset, int count) { return valueOf(data, offset, count); }
    public byte[] getBytes() { return $bytes(0); }
    public byte[] getBytes(java.nio.charset.Charset charset) { return $bytes(charset.$kind); }
    private native byte[] $bytes(int kind);
    public String(byte[] bytes) { }
    public String(byte[] bytes, java.nio.charset.Charset charset) { }
    static String $new(byte[] v) { return $text(v, 0); }
    static String $new(byte[] v, java.nio.charset.Charset c) { return $text(v, c.$kind); }
    private static native String $text(byte[] v, int kind);
  }`,
  "java.lang.CharSequence": r`public interface CharSequence {
    int length();
    char charAt(int index);
    default boolean isEmpty() { return length() == 0; }
    CharSequence subSequence(int start, int end);
    String toString();
    default IntStream chars() { return toString().chars(); }
    static int compare(CharSequence cs1, CharSequence cs2) { return cs1.toString().compareTo(cs2.toString()); }
  }`,
  "java.lang.Comparable": r`public interface Comparable<T> { int compareTo(T o); }`,
  "java.lang.Runnable": r`@FunctionalInterface public interface Runnable { void run(); }`,
  "java.lang.AutoCloseable": r`public interface AutoCloseable { void close() throws Exception; }`,
  "java.io.Closeable": r`public interface Closeable extends AutoCloseable { void close() throws IOException; }`,
  "java.lang.Cloneable": r`public interface Cloneable { }`,
  "java.io.Serializable": r`public interface Serializable { }`,
  "java.lang.Appendable": r`public interface Appendable { }`,
  "java.lang.Iterable": r`public interface Iterable<T> {
    Iterator<T> iterator();
    default void forEach(Consumer<? super T> action) {
      Objects.requireNonNull(action);
      for (T t : this) action.accept(t);
    }
  }`,
  "java.lang.Number": r`public abstract class Number implements java.io.Serializable {
    public Number() { }
    public abstract int intValue();
    public abstract long longValue();
    public abstract float floatValue();
    public abstract double doubleValue();
    public byte byteValue() { return (byte) intValue(); }
    public short shortValue() { return (short) intValue(); }
  }`,
  "java.lang.Integer": r`public final class Integer extends Number implements Comparable<Integer> {
    public static final int MIN_VALUE = 0x80000000;
    public static final int MAX_VALUE = 0x7fffffff;
    public static final int SIZE = 32;
    public static final int BYTES = 4;
    private native int $v();
    public Integer(int value) { }
    public Integer(String s) throws NumberFormatException { }
    static native Integer $new(int v);
    static Integer $new(String s) { return $new(parseInt(s)); }
    ${conv}
    public static native String toString(int i, int radix);
    public static native String toHexString(int i);
    public static native String toOctalString(int i);
    public static native String toBinaryString(int i);
    public static String toString(int i) { return "" + i; }
    public static native int parseInt(String s, int radix) throws NumberFormatException;
    public static native int parseInt(String s) throws NumberFormatException;
    public static Integer valueOf(String s, int radix) throws NumberFormatException { return parseInt(s, radix); }
    public static Integer valueOf(String s) throws NumberFormatException { return parseInt(s); }
    public static Integer valueOf(int i) { return i; }
    public String toString() { return "" + $v(); }
    public int hashCode() { return $v(); }
    public static int hashCode(int value) { return value; }
    public native boolean equals(Object obj);
    public int compareTo(Integer anotherInteger) { return compare($v(), anotherInteger.$v()); }
    public static int compare(int x, int y) { return (x < y) ? -1 : ((x == y) ? 0 : 1); }
    public static int signum(int i) { return i > 0 ? 1 : i < 0 ? -1 : 0; }
    public static int sum(int a, int b) { return a + b; }
    public static int max(int a, int b) { return a >= b ? a : b; }
    public static int min(int a, int b) { return a <= b ? a : b; }
    public static native int bitCount(int i);
    public static native int reverse(int i);
    public static native int highestOneBit(int i);
    public static native int lowestOneBit(int i);
    public static native int numberOfLeadingZeros(int i);
    public static native int numberOfTrailingZeros(int i);
    public static int rotateLeft(int i, int distance) { return (i << distance) | (i >>> -distance); }
    public static int rotateRight(int i, int distance) { return (i >>> distance) | (i << -distance); }
    public static int remainderUnsigned(int a, int b) { return (int) ((a & 0xffffffffL) % (b & 0xffffffffL)); }
    public static String toUnsignedString(int i) { return "" + (i & 0xffffffffL); }
    public static int compareUnsigned(int x, int y) { return Long.compare(x & 0xffffffffL, y & 0xffffffffL); }
    public static int reverseBytes(int i) { return (i << 24) | ((i & 0xff00) << 8) | ((i >>> 8) & 0xff00) | (i >>> 24); }
    public static Integer decode(String nm) throws NumberFormatException {
      String s = nm; boolean neg = false; int radix = 10;
      if (s.isEmpty()) throw new NumberFormatException("Zero length string");
      if (s.charAt(0) == '-') { neg = true; s = s.substring(1); } else if (s.charAt(0) == '+') s = s.substring(1);
      if (s.startsWith("0x") || s.startsWith("0X")) { s = s.substring(2); radix = 16; }
      else if (s.startsWith("#")) { s = s.substring(1); radix = 16; }
      else if (s.startsWith("0") && s.length() > 1) { s = s.substring(1); radix = 8; }
      if (s.startsWith("-") || s.startsWith("+")) throw new NumberFormatException("Sign character in wrong position");
      return parseInt(neg ? "-" + s : s, radix);
    }
    public static int divideUnsigned(int a, int b) { return (int) ((a & 0xffffffffL) / (b & 0xffffffffL)); }
    public static long toUnsignedLong(int x) { return x & 0xffffffffL; }
  }`,
  "java.lang.Long": r`public final class Long extends Number implements Comparable<Long> {
    public static final long MIN_VALUE = 0x8000000000000000L;
    public static final long MAX_VALUE = 0x7fffffffffffffffL;
    public static final int SIZE = 64;
    public static final int BYTES = 8;
    private native long $v();
    public Long(long value) { }
    public Long(String s) throws NumberFormatException { }
    static native Long $new(long v);
    static Long $new(String s) { return $new(parseLong(s)); }
    ${conv}
    public static native String toString(long i, int radix);
    public static native String toHexString(long i);
    public static native String toOctalString(long i);
    public static native String toBinaryString(long i);
    public static String toString(long i) { return "" + i; }
    public static native long parseLong(String s, int radix) throws NumberFormatException;
    public static native long parseLong(String s) throws NumberFormatException;
    public static Long valueOf(String s) throws NumberFormatException { return parseLong(s); }
    public static Long valueOf(long l) { return l; }
    public String toString() { return "" + $v(); }
    public int hashCode() { return hashCode($v()); }
    public static int hashCode(long value) { return (int) (value ^ (value >>> 32)); }
    public native boolean equals(Object obj);
    public int compareTo(Long anotherLong) { return compare($v(), anotherLong.$v()); }
    public static int compare(long x, long y) { return (x < y) ? -1 : ((x == y) ? 0 : 1); }
    public static int signum(long i) { return i > 0 ? 1 : i < 0 ? -1 : 0; }
    public static long sum(long a, long b) { return a + b; }
    public static long max(long a, long b) { return a >= b ? a : b; }
    public static long min(long a, long b) { return a <= b ? a : b; }
    public static native int bitCount(long i);
    public static native int numberOfLeadingZeros(long i);
    public static native int numberOfTrailingZeros(long i);
  }`,
  "java.lang.Short": r`public final class Short extends Number implements Comparable<Short> {
    public static final short MIN_VALUE = -32768;
    public static final short MAX_VALUE = 32767;
    public static final int SIZE = 16;
    public static final int BYTES = 2;
    private native short $v();
    public Short(short value) { }
    public Short(String s) throws NumberFormatException { }
    static native Short $new(short v);
    static Short $new(String s) { return $new(parseShort(s)); }
    ${conv}
    public static String toString(short s) { return "" + s; }
    public static short parseShort(String s) throws NumberFormatException {
      int i = Integer.parseInt(s);
      if (i < MIN_VALUE || i > MAX_VALUE) throw new NumberFormatException("Value out of range. Value:\"" + s + "\" Radix:10");
      return (short) i;
    }
    public static Short valueOf(String s) throws NumberFormatException { return parseShort(s); }
    public static Short valueOf(short s) { return s; }
    public String toString() { return "" + $v(); }
    public int hashCode() { return $v(); }
    public static int hashCode(short value) { return value; }
    public native boolean equals(Object obj);
    public int compareTo(Short anotherShort) { return $v() - anotherShort.$v(); }
    public static int compare(short x, short y) { return x - y; }
  }`,
  "java.lang.Byte": r`public final class Byte extends Number implements Comparable<Byte> {
    public static final byte MIN_VALUE = -128;
    public static final byte MAX_VALUE = 127;
    public static final int SIZE = 8;
    public static final int BYTES = 1;
    private native byte $v();
    public Byte(byte value) { }
    public Byte(String s) throws NumberFormatException { }
    static native Byte $new(byte v);
    static Byte $new(String s) { return $new(parseByte(s)); }
    ${conv}
    public static String toString(byte b) { return "" + b; }
    public static byte parseByte(String s) throws NumberFormatException {
      int i = Integer.parseInt(s);
      if (i < MIN_VALUE || i > MAX_VALUE) throw new NumberFormatException("Value out of range. Value:\"" + s + "\" Radix:10");
      return (byte) i;
    }
    public static Byte valueOf(String s) throws NumberFormatException { return parseByte(s); }
    public static Byte valueOf(byte b) { return b; }
    public String toString() { return "" + $v(); }
    public int hashCode() { return $v(); }
    public static int hashCode(byte value) { return value; }
    public native boolean equals(Object obj);
    public int compareTo(Byte anotherByte) { return $v() - anotherByte.$v(); }
    public static int compare(byte x, byte y) { return x - y; }
    public static int toUnsignedInt(byte x) { return x & 0xff; }
  }`,
  "java.lang.Double": r`public final class Double extends Number implements Comparable<Double> {
    public static final double POSITIVE_INFINITY = 1.0 / 0.0;
    public static final double NEGATIVE_INFINITY = -1.0 / 0.0;
    public static final double NaN = 0.0d / 0.0;
    public static final double MAX_VALUE = 1.7976931348623157E308;
    public static final double MIN_VALUE = 4.9E-324;
    public static final int SIZE = 64;
    public static final int BYTES = 8;
    private native double $v();
    public Double(double value) { }
    public Double(String s) throws NumberFormatException { }
    static native Double $new(double v);
    static Double $new(String s) { return $new(parseDouble(s)); }
    ${conv}
    public static String toString(double d) { return "" + d; }
    public static Double valueOf(String s) throws NumberFormatException { return parseDouble(s); }
    public static Double valueOf(double d) { return d; }
    public static native double parseDouble(String s) throws NumberFormatException;
    public static native double longBitsToDouble(long bits);
    public static boolean isNaN(double v) { return v != v; }
    public static boolean isInfinite(double v) { return v == POSITIVE_INFINITY || v == NEGATIVE_INFINITY; }
    public static boolean isFinite(double d) { return !isNaN(d) && !isInfinite(d); }
    public boolean isNaN() { return isNaN($v()); }
    public boolean isInfinite() { return isInfinite($v()); }
    public String toString() { return "" + $v(); }
    public int hashCode() { return hashCode($v()); }
    public static native int hashCode(double value);
    public native boolean equals(Object obj);
    public static native long doubleToLongBits(double value);
    public int compareTo(Double anotherDouble) { return compare($v(), anotherDouble.$v()); }
    public static native int compare(double d1, double d2);
    public static double sum(double a, double b) { return a + b; }
    public static double max(double a, double b) { return Math.max(a, b); }
    public static double min(double a, double b) { return Math.min(a, b); }
  }`,
  "java.lang.Float": r`public final class Float extends Number implements Comparable<Float> {
    public static final float POSITIVE_INFINITY = 1.0f / 0.0f;
    public static final float NEGATIVE_INFINITY = -1.0f / 0.0f;
    public static final float NaN = 0.0f / 0.0f;
    public static final float MAX_VALUE = 3.4028235E38f;
    public static final float MIN_VALUE = 1.4E-45f;
    public static final int SIZE = 32;
    public static final int BYTES = 4;
    private native float $v();
    public Float(float value) { }
    public Float(String s) throws NumberFormatException { }
    static native Float $new(float v);
    static Float $new(String s) { return $new(parseFloat(s)); }
    ${conv}
    public static String toString(float f) { return "" + f; }
    public static Float valueOf(String s) throws NumberFormatException { return parseFloat(s); }
    public static Float valueOf(float f) { return f; }
    public static native float parseFloat(String s) throws NumberFormatException;
    public static boolean isNaN(float v) { return v != v; }
    public static boolean isInfinite(float v) { return v == POSITIVE_INFINITY || v == NEGATIVE_INFINITY; }
    public static boolean isFinite(float f) { return !isNaN(f) && !isInfinite(f); }
    public boolean isInfinite() { return isInfinite($v()); }
    public static int floatToIntBits(float value) { return hashCode(value); }
    public boolean isNaN() { return isNaN($v()); }
    public String toString() { return "" + $v(); }
    public int hashCode() { return hashCode($v()); }
    public static native int hashCode(float value);
    public native boolean equals(Object obj);
    public int compareTo(Float anotherFloat) { return compare($v(), anotherFloat.$v()); }
    public static int compare(float f1, float f2) { return Double.compare(f1, f2); }
    public static float sum(float a, float b) { return a + b; }
    public static float max(float a, float b) { return Math.max(a, b); }
    public static float min(float a, float b) { return Math.min(a, b); }
  }`,
  "java.lang.Boolean": r`public final class Boolean implements java.io.Serializable, Comparable<Boolean> {
    public static final Boolean TRUE = true;
    public static final Boolean FALSE = false;
    public native boolean booleanValue();
    public Boolean(boolean value) { }
    public Boolean(String s) { }
    static native Boolean $new(boolean v);
    static Boolean $new(String s) { return $new(parseBoolean(s)); }
    public static boolean parseBoolean(String s) { return "true".equalsIgnoreCase(s); }
    public static Boolean valueOf(boolean b) { return b; }
    public static Boolean valueOf(String s) { return parseBoolean(s); }
    public static String toString(boolean b) { return b ? "true" : "false"; }
    public String toString() { return booleanValue() ? "true" : "false"; }
    public int hashCode() { return hashCode(booleanValue()); }
    public static int hashCode(boolean value) { return value ? 1231 : 1237; }
    public native boolean equals(Object obj);
    public int compareTo(Boolean b) { return compare(booleanValue(), b.booleanValue()); }
    public static int compare(boolean x, boolean y) { return (x == y) ? 0 : (x ? 1 : -1); }
    public static boolean logicalAnd(boolean a, boolean b) { return a & b; }
    public static boolean logicalOr(boolean a, boolean b) { return a | b; }
    public static boolean logicalXor(boolean a, boolean b) { return a ^ b; }
  }`,
  "java.lang.Character": r`public final class Character implements java.io.Serializable, Comparable<Character> {
    public static final char MIN_VALUE = '\u0000';
    public static final char MAX_VALUE = '\uFFFF';
    public static final int SIZE = 16;
    public static final int BYTES = 2;
    public native char charValue();
    public Character(char value) { }
    static native Character $new(char v);
    public static Character valueOf(char c) { return c; }
    public int hashCode() { return charValue(); }
    public static int hashCode(char value) { return value; }
    public native boolean equals(Object obj);
    public String toString() { return String.valueOf(charValue()); }
    public static String toString(char c) { return String.valueOf(c); }
    public static native String toString(int codePoint);
    public static char[] toChars(int codePoint) { return toString(codePoint).toCharArray(); }
    public static native boolean isLowerCase(int codePoint);
    public static native boolean isUpperCase(int codePoint);
    public static native boolean isDigit(int codePoint);
    public static native boolean isLetter(int codePoint);
    public static native boolean isLetterOrDigit(int codePoint);
    public static native boolean isAlphabetic(int codePoint);
    public static native boolean isWhitespace(int codePoint);
    public static native boolean isSpaceChar(int codePoint);
    public static boolean isLowerCase(char ch) { return isLowerCase((int) ch); }
    public static boolean isUpperCase(char ch) { return isUpperCase((int) ch); }
    public static boolean isDigit(char ch) { return isDigit((int) ch); }
    public static boolean isLetter(char ch) { return isLetter((int) ch); }
    public static boolean isLetterOrDigit(char ch) { return isLetterOrDigit((int) ch); }
    public static boolean isWhitespace(char ch) { return isWhitespace((int) ch); }
    public static boolean isSpaceChar(char ch) { return isSpaceChar((int) ch); }
    public static native int toLowerCase(int codePoint);
    public static native int toUpperCase(int codePoint);
    public static char toLowerCase(char ch) { return (char) toLowerCase((int) ch); }
    public static char toUpperCase(char ch) { return (char) toUpperCase((int) ch); }
    public static native int digit(int codePoint, int radix);
    public static int digit(char ch, int radix) { return digit((int) ch, radix); }
    public static int getNumericValue(char ch) { return digit((int) ch, 36); }
    public static int getNumericValue(int codePoint) { return digit(codePoint, 36); }
    public static char forDigit(int digit, int radix) {
      if (digit >= radix || digit < 0 || radix < 2 || radix > 36) return '\0';
      return (char) (digit < 10 ? '0' + digit : 'a' - 10 + digit);
    }
    public int compareTo(Character anotherCharacter) { return charValue() - anotherCharacter.charValue(); }
    public static int compare(char x, char y) { return x - y; }
  }`,
  "java.lang.Void": r`public final class Void { private Void() { } }`,
  "java.lang.Math": r`public final class Math {
    private Math() { }
    public static final double E = 2.718281828459045;
    public static final double PI = 3.141592653589793;
    public static native double sin(double a);
    public static native double cos(double a);
    public static native double tan(double a);
    public static native double asin(double a);
    public static native double acos(double a);
    public static native double atan(double a);
    public static native double sinh(double x);
    public static native double cosh(double x);
    public static native double tanh(double x);
    public static native double exp(double a);
    public static native double log(double a);
    public static native double log10(double a);
    public static native double sqrt(double a);
    public static native double cbrt(double a);
    public static native double ceil(double a);
    public static native double floor(double a);
    public static native double rint(double a);
    public static native double atan2(double y, double x);
    public static native double pow(double a, double b);
    public static native double hypot(double x, double y);
    public static native int round(float a);
    public static native long round(double a);
    public static native double random();
    public static double toRadians(double angdeg) { return angdeg * 0.017453292519943295; }
    public static double toDegrees(double angrad) { return angrad * 57.29577951308232; }
    public static int addExact(int x, int y) { long r = (long) x + y; if ((int) r != r) throw new ArithmeticException("integer overflow"); return (int) r; }
    public static long addExact(long x, long y) { long r = x + y; if (((x ^ r) & (y ^ r)) < 0) throw new ArithmeticException("long overflow"); return r; }
    public static int subtractExact(int x, int y) { long r = (long) x - y; if ((int) r != r) throw new ArithmeticException("integer overflow"); return (int) r; }
    public static long subtractExact(long x, long y) { long r = x - y; if (((x ^ y) & (x ^ r)) < 0) throw new ArithmeticException("long overflow"); return r; }
    public static int multiplyExact(int x, int y) { long r = (long) x * (long) y; if ((int) r != r) throw new ArithmeticException("integer overflow"); return (int) r; }
    public static long multiplyExact(long x, int y) { return multiplyExact(x, (long) y); }
    public static native long multiplyExact(long x, long y);
    public static int incrementExact(int a) { return addExact(a, 1); }
    public static long incrementExact(long a) { return addExact(a, 1L); }
    public static int decrementExact(int a) { return subtractExact(a, 1); }
    public static long decrementExact(long a) { return subtractExact(a, 1L); }
    public static long negateExact(long a) { if (a == Long.MIN_VALUE) throw new ArithmeticException("long overflow"); return -a; }
    public static final double TAU = 2.0 * PI;
    public static native double log1p(double x);
    public static native double expm1(double x);
    public static native double copySign(double magnitude, double sign);
    public static float signum(float f) { return (f == 0.0f || f != f) ? f : f > 0 ? 1.0f : -1.0f; }
    public static long multiplyFull(int x, int y) { return (long) x * (long) y; }
    public static int ceilMod(int x, int y) { return x - ceilDiv(x, y) * y; }
    public static int divideExact(int x, int y) { int q = x / y; if ((x & y & q) >= 0) return q; throw new ArithmeticException("integer overflow"); }
    public static long absExact(long a) { if (a == Long.MIN_VALUE) throw new ArithmeticException("Overflow to represent absolute value of Long.MIN_VALUE"); return abs(a); }
    public static long clamp(long value, long min, long max) {
      if (min > max) throw new IllegalArgumentException(min + " > " + max);
      return min(max, max(value, min));
    }
    public static float clamp(float value, float min, float max) {
      if (!(min <= max)) throw new IllegalArgumentException(min + " > " + max);
      return min(max, max(value, min));
    }
    public static int negateExact(int a) { if (a == Integer.MIN_VALUE) throw new ArithmeticException("integer overflow"); return -a; }
    public static int toIntExact(long value) { if ((int) value != value) throw new ArithmeticException("integer overflow"); return (int) value; }
    public static int floorDiv(int x, int y) { int q = x / y; if ((x ^ y) < 0 && q * y != x) return q - 1; return q; }
    public static long floorDiv(long x, int y) { return floorDiv(x, (long) y); }
    public static long floorDiv(long x, long y) { long q = x / y; if ((x ^ y) < 0 && q * y != x) return q - 1; return q; }
    public static int floorMod(int x, int y) { int m = x % y; if ((m ^ y) < 0 && m != 0) m += y; return m; }
    public static int floorMod(long x, int y) { return (int) floorMod(x, (long) y); }
    public static long floorMod(long x, long y) { long m = x % y; if ((m ^ y) < 0 && m != 0) m += y; return m; }
    public static int ceilDiv(int x, int y) { int q = x / y; if ((x ^ y) >= 0 && q * y != x) return q + 1; return q; }
    public static int abs(int a) { return a < 0 ? -a : a; }
    public static long abs(long a) { return a < 0 ? -a : a; }
    public static float abs(float a) { return (float) abs((double) a); }
    public static native double abs(double a);
    public static int absExact(int a) { if (a == Integer.MIN_VALUE) throw new ArithmeticException("Overflow to represent absolute value of Integer.MIN_VALUE"); return abs(a); }
    public static int max(int a, int b) { return a >= b ? a : b; }
    public static long max(long a, long b) { return a >= b ? a : b; }
    public static float max(float a, float b) { return (float) max((double) a, (double) b); }
    public static native double max(double a, double b);
    public static int min(int a, int b) { return a <= b ? a : b; }
    public static long min(long a, long b) { return a <= b ? a : b; }
    public static float min(float a, float b) { return (float) min((double) a, (double) b); }
    public static native double min(double a, double b);
    public static int clamp(long value, int min, int max) {
      if (min > max) throw new IllegalArgumentException(min + " > " + max);
      return (int) min((long) max, max(value, (long) min));
    }
    public static double clamp(double value, double min, double max) {
      if (!(min <= max)) throw new IllegalArgumentException(min + " > " + max);
      return min(max, max(value, min));
    }
    public static native double nextDown(double d);
    public static native double nextUp(double d);
    public static double signum(double d) { return (d == 0.0 || d != d) ? d : d > 0 ? 1.0 : -1.0; }
    public static double fma(double a, double b, double c) { return new java.math.BigDecimal(a).multiply(new java.math.BigDecimal(b)).add(new java.math.BigDecimal(c)).doubleValue(); }
  }`,
  "java.lang.System": r`public final class System {
    private System() { }
    public static final java.io.InputStream in = new java.io.InputStream.$In();
    public static final java.io.PrintStream out = java.io.PrintStream.$make(false);
    public static final java.io.PrintStream err = java.io.PrintStream.$make(true);
    public static native long currentTimeMillis();
    public static native long nanoTime();
    public static native void arraycopy(Object src, int srcPos, Object dest, int destPos, int length);
    public static native int identityHashCode(Object x);
    public static String lineSeparator() { return "\n"; }
    public static native void exit(int status);
    public static void gc() { }
    static native void $unsupported(String what);
  }`,
  "java.io.InputStream": r`public abstract class InputStream implements Closeable {
    public InputStream() { }
    public abstract int read() throws IOException;
    public void close() throws IOException { }
    static class $In extends InputStream { public native int read() throws IOException; }
  }`,
  "java.nio.charset.Charset": r`public abstract class Charset implements Comparable<Charset> {
    final String $name;
    final int $kind;
    Charset(String n, int k) { $name = n; $kind = k; }
    static class $C extends Charset { $C(String n, int k) { super(n, k); } }
    public final String name() { return $name; }
    public final String toString() { return $name; }
    public final int compareTo(Charset that) { return $name.compareToIgnoreCase(that.$name); }
    public static Charset defaultCharset() { return StandardCharsets.UTF_8; }
  }`,
  "java.nio.charset.StandardCharsets": r`public final class StandardCharsets {
    private StandardCharsets() { }
    public static final Charset US_ASCII = new Charset.$C("US-ASCII", 2);
    public static final Charset ISO_8859_1 = new Charset.$C("ISO-8859-1", 1);
    public static final Charset UTF_8 = new Charset.$C("UTF-8", 0);
  }`,
  "java.io.Reader": r`public abstract class Reader implements Closeable {
    Reader() { }
    public int read() throws IOException { return -1; }
    String $line() { return null; }
  }`,
  "java.io.InputStreamReader": r`public class InputStreamReader extends Reader {
    public InputStreamReader(InputStream in) { }
    public native int read() throws IOException;
    native String $line();
    public void close() throws IOException { }
  }`,
  "java.io.StringReader": r`public class StringReader extends Reader {
    private String s;
    private int p;
    public StringReader(String s) { this.s = s; if (s == null) throw new NullPointerException(); }
    public int read() throws IOException { return p < s.length() ? s.charAt(p++) : -1; }
    String $line() {
      if (p >= s.length()) return null;
      int i = s.indexOf('\n', p);
      String r = i < 0 ? s.substring(p) : s.substring(p, i);
      p = i < 0 ? s.length() : i + 1;
      return r;
    }
    public void close() { }
  }`,
  "java.io.BufferedReader": r`public class BufferedReader extends Reader {
    private Reader in;
    public BufferedReader(Reader in) { this.in = in; }
    public int read() throws IOException { return in.read(); }
    String $line() { return in.$line(); }
    public String readLine() throws IOException { return in.$line(); }
    public boolean ready() throws IOException { return true; }
    public Stream<String> lines() {
      List<String> all = new ArrayList<>();
      for (String l = in.$line(); l != null; l = in.$line()) all.add(l);
      return all.stream();
    }
    public void close() throws IOException { in.close(); }
  }`,
  "java.io.PrintStream": r`public class PrintStream implements Appendable, Closeable {
    private boolean $err;
    private PrintStream(boolean e) { $err = e; }
    static PrintStream $make(boolean e) { return new PrintStream(e); }
    private native void $w(boolean e, String s);
    public PrintStream append(CharSequence csq, int start, int end) { return append((csq == null ? "null" : csq).subSequence(start, end)); }
    public PrintStream append(char c) { print(c); return this; }
    public void flush() { }
    public void close() { }
    public void print(boolean b) { $w($err, String.valueOf(b)); }
    public void print(char c) { $w($err, String.valueOf(c)); }
    public void print(int i) { $w($err, "" + i); }
    public void print(long l) { $w($err, "" + l); }
    public void print(float f) { $w($err, "" + f); }
    public void print(double d) { $w($err, "" + d); }
    public void print(char[] cbuf) { int n = cbuf.length; $w($err, String.valueOf(cbuf)); }
    public void print(String s) { $w($err, "" + s); }
    public void print(Object obj) { $w($err, String.valueOf(obj)); }
    public void println() { $w($err, "\n"); }
    public void println(boolean x) { $w($err, x + "\n"); }
    public void println(char x) { $w($err, x + "\n"); }
    public void println(int x) { $w($err, x + "\n"); }
    public void println(long x) { $w($err, x + "\n"); }
    public void println(float x) { $w($err, x + "\n"); }
    public void println(double x) { $w($err, x + "\n"); }
    public void println(char[] x) { print(x); println(); }
    public void println(String x) { $w($err, x + "\n"); }
    public void println(Object x) { $w($err, String.valueOf(x) + "\n"); }
    public PrintStream printf(String format, Object... args) { return format(format, args); }
    public PrintStream printf(Locale l, String format, Object... args) { return format(l, format, args); }
    public PrintStream format(String format, Object... args) { $w($err, Locale.$format(null, format, args)); return this; }
    public PrintStream format(Locale l, String format, Object... args) { $w($err, Locale.$format(l, format, args)); return this; }
    public PrintStream append(CharSequence csq) { print(String.valueOf(csq)); return this; }
  }`,
  "java.lang.IO": r`public final class IO {
    private IO() { }
    public static void println(Object obj) { System.out.println(obj); }
    public static void println() { System.out.println(); }
    public static void print(Object obj) { System.out.print(obj); }
    public static String readln() { return new java.io.InputStreamReader(System.in).$line(); }
    public static String readln(String prompt) { System.out.print(prompt); return readln(); }
  }`,
  "java.lang.StringBuilder": r`public final class StringBuilder implements java.io.Serializable, Comparable<StringBuilder>, CharSequence, Appendable {
    public StringBuilder() { }
    public StringBuilder(int capacity) { if (capacity < 0) throw new NegativeArraySizeException("" + capacity); }
    public StringBuilder(String str) { append(Objects.requireNonNull(str)); }
    public StringBuilder(CharSequence seq) { append(seq.toString()); }
    public int compareTo(StringBuilder another) { return toString().compareTo(another.toString()); }
    public StringBuilder append(Object obj) { return append(String.valueOf(obj)); }
    public native StringBuilder append(String str);
    public StringBuilder append(CharSequence s) { return append(String.valueOf(s)); }
    public StringBuilder append(CharSequence s, int start, int end) { return append(String.valueOf(s).substring(start, end)); }
    public StringBuilder append(char[] str) { return append(String.valueOf(str)); }
    public StringBuilder append(boolean b) { return append("" + b); }
    public native StringBuilder append(char c);
    public StringBuilder append(int i) { return append("" + i); }
    public StringBuilder append(long lng) { return append("" + lng); }
    public StringBuilder append(float f) { return append("" + f); }
    public StringBuilder append(double d) { return append("" + d); }
    public StringBuilder appendCodePoint(int codePoint) { return append(Character.toString(codePoint)); }
    public native StringBuilder delete(int start, int end);
    public native StringBuilder deleteCharAt(int index);
    public native StringBuilder replace(int start, int end, String str);
    public StringBuilder insert(int offset, Object obj) { return insert(offset, String.valueOf(obj)); }
    public native StringBuilder insert(int offset, String str);
    public StringBuilder insert(int offset, char[] str) { return insert(offset, String.valueOf(str)); }
    public StringBuilder insert(int dstOffset, CharSequence s) { return insert(dstOffset, String.valueOf(s)); }
    public StringBuilder insert(int offset, boolean b) { return insert(offset, "" + b); }
    public StringBuilder insert(int offset, char c) { return insert(offset, "" + c); }
    public StringBuilder insert(int offset, int i) { return insert(offset, "" + i); }
    public StringBuilder insert(int offset, long l) { return insert(offset, "" + l); }
    public StringBuilder insert(int offset, float f) { return insert(offset, "" + f); }
    public StringBuilder insert(int offset, double d) { return insert(offset, "" + d); }
    public int indexOf(String str) { return toString().indexOf(str); }
    public int indexOf(String str, int fromIndex) { return toString().indexOf(str, fromIndex); }
    public int lastIndexOf(String str) { return toString().lastIndexOf(str); }
    public native StringBuilder reverse();
    public native StringBuilder repeat(CharSequence cs, int count);
    public native String toString();
    public native int length();
    public native char charAt(int index);
    public native void setCharAt(int index, char ch);
    public native void setLength(int newLength);
    public int capacity() { return Math.max(16, length()); }
    public void ensureCapacity(int minimumCapacity) { }
    public void trimToSize() { }
    public String substring(int start) { return substring(start, length()); }
    public native String substring(int start, int end);
    public CharSequence subSequence(int start, int end) { return substring(start, end); }
    public IntStream chars() { return toString().chars(); }
  }`,
  "java.lang.Enum": r`public abstract class Enum<E extends Enum<E>> implements Comparable<E>, java.io.Serializable {
    private String $name;
    private int $ordinal;
    public final String name() { return $name; }
    public final int ordinal() { return $ordinal; }
    public String toString() { return $name; }
    public final boolean equals(Object other) { return this == other; }
    public final int compareTo(E o) {
      if (getDeclaringClass() != o.getDeclaringClass()) throw new ClassCastException();
      return $ordinal - o.ordinal();
    }
    public final native Class<E> getDeclaringClass();
    static native Object[] $values(Class<?> c);
    public static <T extends Enum<T>> T valueOf(Class<T> enumClass, String name) {
      for (Object o : $values(enumClass)) if (((Enum<?>) o).$name.equals(name)) return (T) o;
      if (name == null) throw new NullPointerException("Name is null");
      throw new IllegalArgumentException("No enum constant " + enumClass.getCanonicalName() + "." + name);
    }
  }`,
  "java.lang.Record": r`public abstract class Record {
    protected Record() { }
    public abstract boolean equals(Object obj);
    public abstract int hashCode();
    public abstract String toString();
  }`,
  "java.lang.Class": r`public final class Class<T> implements java.io.Serializable {
    private Class() { }
    public native String getName();
    public native String getSimpleName();
    public native String getCanonicalName();
    public native String getPackageName();
    public native String getTypeName();
    public native boolean isInstance(Object obj);
    public native boolean isInterface();
    public native boolean isArray();
    public native boolean isPrimitive();
    public native boolean isEnum();
    public native boolean isRecord();
    public native Class<? super T> getSuperclass();
    public T[] getEnumConstants() { return (T[]) Enum.$values(this); }
    public T cast(Object obj) {
      if (obj != null && !isInstance(obj)) throw new ClassCastException("Cannot cast " + obj.getClass().getName() + " to " + getName());
      return (T) obj;
    }
    public String toString() { return (isInterface() ? "interface " : (isPrimitive() ? "" : "class ")) + getName(); }
  }`,
  "java.lang.StackTraceElement": r`public final class StackTraceElement implements java.io.Serializable {
    private String c; private String m; private int l;
    StackTraceElement(String c, String m, int l) { this.c = c; this.m = m; this.l = l; }
    public String getClassName() { return c; }
    public String getMethodName() { return m; }
    public int getLineNumber() { return l; }
    public String getFileName() { return "Main.java"; }
    public String toString() { return c + "." + m + "(Main.java:" + l + ")"; }
  }`,
  "java.lang.Throwable": r`public class Throwable implements java.io.Serializable {
    private String $msg;
    private Throwable $cause;
    private boolean $init;
    private List<Throwable> $sup;
    public Throwable() { $fill(); }
    public Throwable(String message) { $fill(); $msg = message; }
    public Throwable(String message, Throwable cause) { $fill(); $msg = message; $cause = cause; $init = true; }
    public Throwable(Throwable cause) { $fill(); $msg = (cause == null ? null : cause.toString()); $cause = cause; $init = true; }
    protected Throwable(String message, Throwable cause, boolean enableSuppression, boolean writableStackTrace) { $fill(); $msg = message; $cause = cause; $init = true; }
    private native void $fill();
    public String getMessage() { return $msg; }
    public String getLocalizedMessage() { return getMessage(); }
    public Throwable getCause() { return $cause; }
    public Throwable initCause(Throwable cause) {
      if ($init) throw new IllegalStateException("Can't overwrite cause with " + Objects.toString(cause, "a null"), this);
      if (cause == this) throw new IllegalArgumentException("Self-causation not permitted", this);
      $cause = cause; $init = true;
      return this;
    }
    public String toString() {
      String s = getClass().getName();
      String message = getLocalizedMessage();
      return (message != null) ? (s + ": " + message) : s;
    }
    private native String $trace(Throwable over);
    private native int $depth();
    private native String $at(int i, int what);
    String $text(String head, Throwable over) {
      StringBuilder b = new StringBuilder(head).append(toString()).append("\n").append($trace(over));
      if ($sup != null) for (Throwable t : $sup) b.append("\tSuppressed: ").append(t.$text("", this).replace("\n\t", "\n\t\t"));
      if (getCause() != null) b.append(getCause().$text("Caused by: ", this));
      return b.toString();
    }
    public void printStackTrace() { System.err.print($text("", null)); }
    public void printStackTrace(java.io.PrintStream s) { s.print($text("", null)); }
    public StackTraceElement[] getStackTrace() {
      StackTraceElement[] r = new StackTraceElement[$depth()];
      for (int i = 0; i < r.length; i++) r[i] = new StackTraceElement($at(i, 0), $at(i, 1), Integer.parseInt($at(i, 2)));
      return r;
    }
    public Throwable fillInStackTrace() { return this; }
    public final void addSuppressed(Throwable exception) {
      if (exception == this) throw new IllegalArgumentException("Self-suppression not permitted", exception);
      if (exception == null) throw new NullPointerException("Cannot suppress a null exception.");
      if ($sup == null) $sup = new ArrayList<>();
      $sup.add(exception);
    }
    public final Throwable[] getSuppressed() { return $sup == null ? new Throwable[0] : $sup.toArray(new Throwable[0]); }
  }`,
  "java.lang.Exception": r`public class Exception extends Throwable {
    public Exception() { super(); }
    public Exception(String message) { super(message); }
    public Exception(String message, Throwable cause) { super(message, cause); }
    public Exception(Throwable cause) { super(cause); }
    protected Exception(String message, Throwable cause, boolean enableSuppression, boolean writableStackTrace) { super(message, cause); }
  }`,
  "java.lang.RuntimeException": r`public class RuntimeException extends Exception {
    public RuntimeException() { super(); }
    public RuntimeException(String message) { super(message); }
    public RuntimeException(String message, Throwable cause) { super(message, cause); }
    public RuntimeException(Throwable cause) { super(cause); }
    protected RuntimeException(String message, Throwable cause, boolean enableSuppression, boolean writableStackTrace) { super(message, cause); }
  }`,
  "java.lang.Error": exc("Error", "Throwable"),
  "java.lang.AssertionError": r`public class AssertionError extends Error {
    public AssertionError() { }
    private AssertionError(String m) { super(m); }
    public AssertionError(Object detailMessage) { this(String.valueOf(detailMessage)); if (detailMessage instanceof Throwable t) initCause(t); }
    public AssertionError(boolean detailMessage) { this(String.valueOf(detailMessage)); }
    public AssertionError(char detailMessage) { this(String.valueOf(detailMessage)); }
    public AssertionError(int detailMessage) { this(String.valueOf(detailMessage)); }
    public AssertionError(long detailMessage) { this(String.valueOf(detailMessage)); }
    public AssertionError(float detailMessage) { this(String.valueOf(detailMessage)); }
    public AssertionError(double detailMessage) { this(String.valueOf(detailMessage)); }
    public AssertionError(String message, Throwable cause) { super(message, cause); }
  }`,
  "java.lang.VirtualMachineError": exc("VirtualMachineError", "Error").replace(
    "class",
    "abstract class",
  ),
  "java.lang.StackOverflowError": exc("StackOverflowError", "VirtualMachineError", "sm"),
  "java.lang.OutOfMemoryError": exc("OutOfMemoryError", "VirtualMachineError", "sm"),
  "java.lang.LinkageError": exc("LinkageError", "Error", "smt"),
  "java.lang.ExceptionInInitializerError": r`public class ExceptionInInitializerError extends LinkageError {
    public ExceptionInInitializerError() { }
    public ExceptionInInitializerError(Throwable thrown) { super(null, thrown); }
    public ExceptionInInitializerError(String s) { super(s, null); }
    public Throwable getException() { return super.getCause(); }
  }`,
  "java.lang.NoClassDefFoundError": exc("NoClassDefFoundError", "LinkageError", "sm"),
  "java.lang.IncompatibleClassChangeError": exc(
    "IncompatibleClassChangeError",
    "LinkageError",
    "sm",
  ),
  "java.lang.AbstractMethodError": exc("AbstractMethodError", "IncompatibleClassChangeError", "sm"),
  "java.lang.MatchException": exc("MatchException", "RuntimeException", "t"),
  "java.lang.ArithmeticException": exc("ArithmeticException", "RuntimeException", "sm"),
  "java.lang.ArrayStoreException": exc("ArrayStoreException", "RuntimeException", "sm"),
  "java.lang.ClassCastException": exc("ClassCastException", "RuntimeException", "sm"),
  "java.lang.NullPointerException": exc("NullPointerException", "RuntimeException", "sm"),
  "java.lang.NegativeArraySizeException": exc(
    "NegativeArraySizeException",
    "RuntimeException",
    "sm",
  ),
  "java.lang.IllegalArgumentException": exc("IllegalArgumentException", "RuntimeException"),
  "java.lang.IllegalStateException": exc("IllegalStateException", "RuntimeException"),
  "java.lang.IllegalMonitorStateException": exc(
    "IllegalMonitorStateException",
    "RuntimeException",
    "sm",
  ),
  "java.lang.NumberFormatException": exc("NumberFormatException", "IllegalArgumentException", "sm"),
  "java.lang.SecurityException": exc("SecurityException", "RuntimeException"),
  "java.lang.UnsupportedOperationException": exc(
    "UnsupportedOperationException",
    "RuntimeException",
  ),
  "java.lang.IndexOutOfBoundsException": r`public class IndexOutOfBoundsException extends RuntimeException {
    public IndexOutOfBoundsException() { }
    public IndexOutOfBoundsException(String s) { super(s); }
    public IndexOutOfBoundsException(int index) { super("Index out of range: " + index); }
    public IndexOutOfBoundsException(long index) { super("Index out of range: " + index); }
  }`,
  "java.lang.ArrayIndexOutOfBoundsException": r`public class ArrayIndexOutOfBoundsException extends IndexOutOfBoundsException {
    public ArrayIndexOutOfBoundsException() { }
    public ArrayIndexOutOfBoundsException(String s) { super(s); }
    public ArrayIndexOutOfBoundsException(int index) { super("Array index out of range: " + index); }
  }`,
  "java.lang.StringIndexOutOfBoundsException": r`public class StringIndexOutOfBoundsException extends IndexOutOfBoundsException {
    public StringIndexOutOfBoundsException() { }
    public StringIndexOutOfBoundsException(String s) { super(s); }
    public StringIndexOutOfBoundsException(int index) { super("String index out of range: " + index); }
  }`,
  "java.lang.ReflectiveOperationException": exc("ReflectiveOperationException", "Exception"),
  "java.lang.ClassNotFoundException": exc(
    "ClassNotFoundException",
    "ReflectiveOperationException",
    "smt",
  ),
  "java.lang.CloneNotSupportedException": exc("CloneNotSupportedException", "Exception", "sm"),
  "java.lang.InterruptedException": exc("InterruptedException", "Exception", "sm"),
  "java.io.IOException": exc("IOException", "Exception"),
  "java.io.FileNotFoundException": exc("FileNotFoundException", "IOException", "sm"),
  "java.io.EOFException": exc("EOFException", "IOException", "sm"),
  "java.io.UncheckedIOException": r`public class UncheckedIOException extends RuntimeException {
    public UncheckedIOException(String message, IOException cause) { super(message, cause); }
    public UncheckedIOException(IOException cause) { super(cause); }
    public IOException getCause() { return (IOException) super.getCause(); }
  }`,
  "java.util.concurrent.TimeoutException": exc("TimeoutException", "Exception", "sm"),
  "java.sql.SQLException": exc("SQLException", "Exception"),
  "java.util.NoSuchElementException": exc("NoSuchElementException", "RuntimeException"),
  "java.util.InputMismatchException": exc("InputMismatchException", "NoSuchElementException", "sm"),
  "java.util.EmptyStackException": exc("EmptyStackException", "RuntimeException", "s"),
  "java.util.ConcurrentModificationException": exc(
    "ConcurrentModificationException",
    "RuntimeException",
  ),
  "java.util.MissingResourceException": r`public class MissingResourceException extends RuntimeException {
    public MissingResourceException(String s, String className, String key) { super(s); }
  }`,
  "java.util.IllegalFormatException": r`public class IllegalFormatException extends IllegalArgumentException {
    IllegalFormatException(String m) { super(m); }
  }`,
  "java.util.MissingFormatArgumentException": r`public class MissingFormatArgumentException extends IllegalFormatException {
    public MissingFormatArgumentException(String s) { super("Format specifier '" + s + "'"); }
  }`,
  "java.util.UnknownFormatConversionException": r`public class UnknownFormatConversionException extends IllegalFormatException {
    public UnknownFormatConversionException(String s) { super("Conversion = '" + s + "'"); }
  }`,
  "java.util.IllegalFormatConversionException": r`public class IllegalFormatConversionException extends IllegalFormatException {
    public IllegalFormatConversionException(char c, Class<?> arg) { super(c + " != " + arg.getName()); }
  }`,
  "java.util.IllegalFormatPrecisionException": r`public class IllegalFormatPrecisionException extends IllegalFormatException {
    public IllegalFormatPrecisionException(int p) { super("" + p); }
  }`,
  "java.util.MissingFormatWidthException": r`public class MissingFormatWidthException extends IllegalFormatException {
    public MissingFormatWidthException(String s) { super(s); }
  }`,
  "java.util.FormatFlagsConversionMismatchException": r`public class FormatFlagsConversionMismatchException extends IllegalFormatException {
    public FormatFlagsConversionMismatchException(String f, char c) { super("Conversion = " + c + ", Flags = " + f); }
  }`,
  "java.time.DateTimeException": exc("DateTimeException", "RuntimeException", "mt"),
  "java.time.format.DateTimeParseException": r`public class DateTimeParseException extends java.time.DateTimeException {
    private String t; private int i;
    public DateTimeParseException(String message, CharSequence parsedData, int errorIndex) { super(message); t = parsedData.toString(); i = errorIndex; }
    public DateTimeParseException(String message, CharSequence parsedData, int errorIndex, Throwable cause) { super(message, cause); t = parsedData.toString(); i = errorIndex; }
    public String getParsedString() { return t; }
    public int getErrorIndex() { return i; }
  }`,
  "java.time.temporal.UnsupportedTemporalTypeException": exc(
    "UnsupportedTemporalTypeException",
    "java.time.DateTimeException",
    "mt",
  ),
};
LANG["java.lang.StringBuffer"] = (LANG["java.lang.StringBuilder"] as string).replaceAll(
  "StringBuilder",
  "StringBuffer",
);

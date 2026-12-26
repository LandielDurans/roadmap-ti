// java.math: as contas ficam em natives.ts, sobre bigint.
const r = String.raw;

export const MATH: Record<string, string> = {
  "java.math.RoundingMode": r`public enum RoundingMode { UP, DOWN, CEILING, FLOOR, HALF_UP, HALF_DOWN, HALF_EVEN, UNNECESSARY }`,
  "java.math.MathContext": r`public final class MathContext implements java.io.Serializable {
    public static final MathContext UNLIMITED = new MathContext(0, RoundingMode.HALF_UP);
    public static final MathContext DECIMAL32 = new MathContext(7, RoundingMode.HALF_EVEN);
    public static final MathContext DECIMAL64 = new MathContext(16, RoundingMode.HALF_EVEN);
    public static final MathContext DECIMAL128 = new MathContext(34, RoundingMode.HALF_EVEN);
    final int p;
    final RoundingMode m;
    public MathContext(int setPrecision) { this(setPrecision, RoundingMode.HALF_UP); }
    public MathContext(int setPrecision, RoundingMode setRoundingMode) {
      if (setPrecision < 0) throw new IllegalArgumentException("Digits < 0");
      p = setPrecision;
      m = Objects.requireNonNull(setRoundingMode);
    }
    public int getPrecision() { return p; }
    public RoundingMode getRoundingMode() { return m; }
    public String toString() { return "precision=" + p + " roundingMode=" + m; }
  }`,
  "java.math.BigInteger": r`public class BigInteger extends Number implements Comparable<BigInteger> {
    public static final BigInteger ZERO = valueOf(0);
    public static final BigInteger ONE = valueOf(1);
    public static final BigInteger TWO = valueOf(2);
    public static final BigInteger TEN = valueOf(10);
    public BigInteger(String val) { this(val, 10); }
    public BigInteger(String val, int radix) { $init(val, radix); }
    private native void $init(String s, int radix);
    public static native BigInteger valueOf(long val);
    public native BigInteger add(BigInteger val);
    public native BigInteger subtract(BigInteger val);
    public native BigInteger multiply(BigInteger val);
    public native BigInteger divide(BigInteger val);
    public native BigInteger remainder(BigInteger val);
    public BigInteger[] divideAndRemainder(BigInteger val) { return new BigInteger[] {divide(val), remainder(val)}; }
    public native BigInteger mod(BigInteger m);
    public native BigInteger pow(int exponent);
    public native BigInteger modPow(BigInteger exponent, BigInteger m);
    public native BigInteger gcd(BigInteger val);
    public native BigInteger sqrt();
    public BigInteger abs() { return signum() < 0 ? negate() : this; }
    public BigInteger negate() { return ZERO.subtract(this); }
    public native int signum();
    public native BigInteger shiftLeft(int n);
    public native BigInteger shiftRight(int n);
    public native BigInteger and(BigInteger val);
    public native BigInteger or(BigInteger val);
    public native BigInteger xor(BigInteger val);
    public BigInteger not() { return negate().subtract(ONE); }
    public boolean testBit(int n) { return shiftRight(n).and(ONE).signum() != 0; }
    public native int bitLength();
    public native boolean isProbablePrime(int certainty);
    public BigInteger nextProbablePrime() { BigInteger x = add(ONE); while (!x.isProbablePrime(50)) x = x.add(ONE); return x; }
    public native int compareTo(BigInteger val);
    public boolean equals(Object x) { return x instanceof BigInteger b && compareTo(b) == 0; }
    public BigInteger min(BigInteger val) { return compareTo(val) < 0 ? this : val; }
    public BigInteger max(BigInteger val) { return compareTo(val) > 0 ? this : val; }
    public native int hashCode();
    public native String toString(int radix);
    public String toString() { return toString(10); }
    public native int intValue();
    public native long longValue();
    public float floatValue() { return Float.parseFloat(toString()); }
    public native double doubleValue();
    public long longValueExact() { if (bitLength() > 63) throw new ArithmeticException("BigInteger out of long range"); return longValue(); }
    public int intValueExact() { if (bitLength() > 31) throw new ArithmeticException("BigInteger out of int range"); return intValue(); }
  }`,
  "java.math.BigDecimal": r`public class BigDecimal extends Number implements Comparable<BigDecimal> {
    public static final BigDecimal ZERO = valueOf(0);
    public static final BigDecimal ONE = valueOf(1);
    public static final BigDecimal TWO = valueOf(2);
    public static final BigDecimal TEN = valueOf(10);
    public BigDecimal(String val) { $init(Objects.requireNonNull(val)); }
    public BigDecimal(double val) { $init(val); }
    public BigDecimal(int val) { $init("" + val); }
    public BigDecimal(long val) { $init("" + val); }
    public BigDecimal(BigInteger val) { $init(val.toString()); }
    public BigDecimal(BigInteger unscaledVal, int scale) { $init(unscaledVal.toString() + "E" + -(long) scale); }
    private native void $init(String s);
    private native void $init(double d);
    public static native BigDecimal valueOf(long unscaledVal, int scale);
    public static BigDecimal valueOf(long val) { return valueOf(val, 0); }
    public static BigDecimal valueOf(double val) { return new BigDecimal(Double.toString(val)); }
    public native BigDecimal add(BigDecimal augend);
    public BigDecimal add(BigDecimal augend, MathContext mc) { return add(augend).round(mc); }
    public native BigDecimal subtract(BigDecimal subtrahend);
    public BigDecimal subtract(BigDecimal subtrahend, MathContext mc) { return subtract(subtrahend).round(mc); }
    public native BigDecimal multiply(BigDecimal multiplicand);
    public BigDecimal multiply(BigDecimal multiplicand, MathContext mc) { return multiply(multiplicand).round(mc); }
    private native BigDecimal $div(BigDecimal d);
    private native BigDecimal $div(BigDecimal d, int scale, int mode);
    private native BigDecimal $divp(BigDecimal d, int precision, int mode);
    private void $chk(BigDecimal d) { if (d.signum() == 0) throw new ArithmeticException(signum() == 0 ? "Division undefined" : "Division by zero"); }
    public BigDecimal divide(BigDecimal divisor) { $chk(divisor); return $div(divisor); }
    public BigDecimal divide(BigDecimal divisor, RoundingMode roundingMode) { return $div(divisor, scale(), roundingMode.ordinal()); }
    public BigDecimal divide(BigDecimal divisor, int scale, RoundingMode roundingMode) { return $div(divisor, scale, roundingMode.ordinal()); }
    public BigDecimal divide(BigDecimal divisor, MathContext mc) { if (mc.p == 0) return divide(divisor); $chk(divisor); return $divp(divisor, mc.p, mc.m.ordinal()); }
    public native BigDecimal divideToIntegralValue(BigDecimal divisor);
    public BigDecimal remainder(BigDecimal divisor) { return subtract(divideToIntegralValue(divisor).multiply(divisor)); }
    public BigDecimal[] divideAndRemainder(BigDecimal divisor) { BigDecimal q = divideToIntegralValue(divisor); return new BigDecimal[] {q, subtract(q.multiply(divisor))}; }
    public native BigDecimal pow(int n);
    public BigDecimal pow(int n, MathContext mc) { return pow(n).round(mc); }
    public BigDecimal abs() { return signum() < 0 ? negate() : this; }
    public native BigDecimal negate();
    public BigDecimal plus() { return this; }
    private native BigDecimal $round(int precision, int mode);
    public BigDecimal round(MathContext mc) { return mc.p == 0 ? this : $round(mc.p, mc.m.ordinal()); }
    public native int signum();
    public native int scale();
    public native int precision();
    public BigInteger unscaledValue() { return new BigInteger($digits()); }
    private native String $digits();
    private native BigDecimal $scale(int s, int mode);
    public BigDecimal setScale(int newScale, RoundingMode roundingMode) { return $scale(newScale, roundingMode.ordinal()); }
    public BigDecimal setScale(int newScale) { return $scale(newScale, 7); }
    public native BigDecimal movePointLeft(int n);
    public BigDecimal movePointRight(int n) { return movePointLeft(-n); }
    public native BigDecimal scaleByPowerOfTen(int n);
    public native BigDecimal stripTrailingZeros();
    public native int compareTo(BigDecimal val);
    public native boolean equals(Object x);
    public native int hashCode();
    public BigDecimal min(BigDecimal val) { return compareTo(val) <= 0 ? this : val; }
    public BigDecimal max(BigDecimal val) { return compareTo(val) >= 0 ? this : val; }
    public native String toString();
    public native String toPlainString();
    public BigInteger toBigInteger() { return setScale(0, RoundingMode.DOWN).unscaledValue(); }
    public int intValue() { return toBigInteger().intValue(); }
    public long longValue() { return toBigInteger().longValue(); }
    public float floatValue() { return Float.parseFloat(toString()); }
    public double doubleValue() { return Double.parseDouble(toString()); }
    public int intValueExact() { BigInteger i = setScale(0).unscaledValue(); if (i.bitLength() > 31) throw new ArithmeticException("Overflow"); return i.intValue(); }
    public long longValueExact() { BigInteger i = setScale(0).unscaledValue(); if (i.bitLength() > 63) throw new ArithmeticException("Overflow"); return i.longValue(); }
  }`,
};

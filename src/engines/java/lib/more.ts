// Expressões regulares, atômicos e outros nomes que aparecem em exercícios.
const r = String.raw;

export const MORE: Record<string, string> = {
  "java.util.regex.PatternSyntaxException": r`public class PatternSyntaxException extends IllegalArgumentException {
    private final String d, p; private final int i;
    public PatternSyntaxException(String desc, String regex, int index) { d = desc; p = regex; i = index; }
    public int getIndex() { return i; }
    public String getDescription() { return d; }
    public String getPattern() { return p; }
    public String getMessage() { return p == null ? super.getMessage() : d + (i >= 0 ? " near index " + i : "") + "\n" + p + (i >= 0 && i < p.length() ? "\n" + " ".repeat(i) + "^" : ""); }
  }`,
  "java.util.regex.Pattern": r`public final class Pattern implements java.io.Serializable {
    public static final int CASE_INSENSITIVE = 2;
    public static final int MULTILINE = 8;
    public static final int DOTALL = 32;
    private final String p; private final int f;
    private Pattern(String p, int f) { this.p = Objects.requireNonNull(p); this.f = f; Matcher.$ok(p, f); }
    public static Pattern compile(String regex) { return new Pattern(regex, 0); }
    public static Pattern compile(String regex, int flags) { return new Pattern(regex, flags); }
    public String pattern() { return p; }
    public int flags() { return f; }
    public String toString() { return p; }
    public Matcher matcher(CharSequence input) { return new Matcher(this, input.toString()); }
    public static boolean matches(String regex, CharSequence input) { return compile(regex).matcher(input).matches(); }
    public String[] split(CharSequence input) { return input.toString().split((f & 2) != 0 ? "(?i)" + p : p); }
    public static native String quote(String s);
    public Predicate<String> asPredicate() { return s -> matcher(s).find(); }
    public Predicate<String> asMatchPredicate() { return s -> matcher(s).matches(); }
  }`,
  "java.util.regex.MatchResult": r`public interface MatchResult { int start(); int start(int group); int end(); int end(int group); String group(); String group(int group); int groupCount(); }`,
  "java.util.regex.Matcher": r`public final class Matcher implements MatchResult {
    private Pattern p;
    private String s;
    private int[] g;
    private int at;
    Matcher(Pattern p, String s) { this.p = p; this.s = s; }
    static native void $ok(String p, int f);
    private static native int[] $run(String p, int f, String s, int from, int mode);
    private static native int $named(String p, String name);
    private static native String $sub(String t, String s, int[] g, String p);
    private static native int $count(String p);
    private boolean $go(int from, int mode) { g = from > s.length() ? null : $run(p.pattern(), p.flags(), s, from, mode); if (g != null) at = g[1] == g[0] ? g[1] + 1 : g[1]; return g != null; }
    public Pattern pattern() { return p; }
    public boolean matches() { return $go(0, 2); }
    public boolean lookingAt() { return $go(0, 1); }
    public boolean find() { boolean r = $go(at, 0); if (!r) at = s.length() + 1; return r; }
    public boolean find(int start) { if (start < 0 || start > s.length()) throw new IndexOutOfBoundsException("Illegal start index"); at = 0; return $go(start, 0); }
    public Matcher reset() { at = 0; g = null; return this; }
    public Matcher reset(CharSequence input) { s = input.toString(); return reset(); }
    private void $need() { if (g == null) throw new IllegalStateException("No match found"); }
    private void $grp(int i) { if (i < 0 || i * 2 >= g.length) throw new IndexOutOfBoundsException("No group " + i); }
    public String group() { return group(0); }
    public String group(int group) { $need(); $grp(group); return g[group * 2] < 0 ? null : s.substring(g[group * 2], g[group * 2 + 1]); }
    public String group(String name) { Objects.requireNonNull(name, "Group name"); $need(); int i = $named(p.pattern(), name); if (i < 0) throw new IllegalArgumentException("No group with name <" + name + ">"); return group(i); }
    public int start() { return start(0); }
    public int end() { return end(0); }
    public int start(int group) { if (g == null) throw new IllegalStateException("No match available"); $grp(group); return g[group * 2]; }
    public int end(int group) { if (g == null) throw new IllegalStateException("No match available"); $grp(group); return g[group * 2 + 1]; }
    public int groupCount() { return $count(p.pattern()); }
    public boolean hitEnd() { return at >= s.length(); }
    private String $rep(String t, Function<MatchResult, String> f, boolean all) {
      reset();
      StringBuilder b = new StringBuilder();
      int last = 0;
      while (find()) {
        b.append(s, last, g[0]);
        b.append($sub(f == null ? t : f.apply(this), s, g, p.pattern()));
        last = g[1];
        if (!all) break;
      }
      return b.append(s.substring(last)).toString();
    }
    public String replaceAll(String replacement) { return $rep(Objects.requireNonNull(replacement), null, true); }
    public String replaceAll(Function<MatchResult, String> replacer) { return $rep(null, Objects.requireNonNull(replacer), true); }
    public String replaceFirst(String replacement) { return $rep(Objects.requireNonNull(replacement), null, false); }
    public Stream<MatchResult> results() {
      reset();
      List<MatchResult> l = new ArrayList<>();
      while (find()) { Matcher m = new Matcher(p, s); m.g = g; l.add(m); }
      return l.stream();
    }
  }`,
  "java.util.concurrent.atomic.AtomicInteger": r`public class AtomicInteger extends Number {
    private int v;
    public AtomicInteger() { }
    public AtomicInteger(int initialValue) { v = initialValue; }
    public final int get() { return v; }
    public final void set(int newValue) { v = newValue; }
    public final int getAndSet(int newValue) { int o = v; v = newValue; return o; }
    public final boolean compareAndSet(int expectedValue, int newValue) { if (v != expectedValue) return false; v = newValue; return true; }
    public final int getAndIncrement() { return v++; }
    public final int getAndDecrement() { return v--; }
    public final int getAndAdd(int delta) { int o = v; v += delta; return o; }
    public final int incrementAndGet() { return ++v; }
    public final int decrementAndGet() { return --v; }
    public final int addAndGet(int delta) { return v += delta; }
    public final int updateAndGet(IntUnaryOperator updateFunction) { return v = updateFunction.applyAsInt(v); }
    public final int getAndUpdate(IntUnaryOperator updateFunction) { int o = v; v = updateFunction.applyAsInt(v); return o; }
    public final int accumulateAndGet(int x, IntBinaryOperator accumulatorFunction) { return v = accumulatorFunction.applyAsInt(v, x); }
    public String toString() { return "" + v; }
    public int intValue() { return v; }
    public long longValue() { return v; }
    public float floatValue() { return v; }
    public double doubleValue() { return v; }
  }`,
  "java.util.concurrent.atomic.AtomicLong": r`public class AtomicLong extends Number {
    private long v;
    public AtomicLong() { }
    public AtomicLong(long initialValue) { v = initialValue; }
    public final long get() { return v; }
    public final void set(long newValue) { v = newValue; }
    public final long getAndIncrement() { return v++; }
    public final long getAndAdd(long delta) { long o = v; v += delta; return o; }
    public final long incrementAndGet() { return ++v; }
    public final long decrementAndGet() { return --v; }
    public final long addAndGet(long delta) { return v += delta; }
    public String toString() { return "" + v; }
    public int intValue() { return (int) v; }
    public long longValue() { return v; }
    public float floatValue() { return v; }
    public double doubleValue() { return v; }
  }`,
};

// java.util.stream e Optional, escritos em Java para o próprio motor. Cada etapa puxa um elemento
// da anterior, então a ordem dos efeitos (`peek`, curto-circuito, `sorted` como barreira) é a do JDK.
const r = String.raw;

const collectorStatics = r`
    public static <T, C extends Collection<T>> Collector<T, ?, C> toCollection(Supplier<C> collectionFactory) { return new $Col<T, C, C>(collectionFactory, (c, t) -> c.add(t), (a, b) -> { a.addAll(b); return a; }, c -> c); }
    public static <T> Collector<T, ?, List<T>> toList() { return new $Col<T, List<T>, List<T>>(() -> new ArrayList<T>(), (c, t) -> c.add(t), (a, b) -> { a.addAll(b); return a; }, c -> c); }
    public static <T> Collector<T, ?, List<T>> toUnmodifiableList() { return new $Col<T, List<T>, List<T>>(() -> new ArrayList<T>(), (c, t) -> c.add(t), (a, b) -> { a.addAll(b); return a; }, c -> $Imm.$list(c.toArray())); }
    public static <T> Collector<T, ?, Set<T>> toSet() { return new $Col<T, Set<T>, Set<T>>(() -> new HashSet<T>(), (c, t) -> c.add(t), (a, b) -> { a.addAll(b); return a; }, c -> c); }
    public static <T> Collector<T, ?, Set<T>> toUnmodifiableSet() { return new $Col<T, Set<T>, Set<T>>(() -> new HashSet<T>(), (c, t) -> c.add(t), (a, b) -> { a.addAll(b); return a; }, c -> Set.copyOf(c)); }
    public static Collector<CharSequence, ?, String> joining() { return joining("", "", ""); }
    public static Collector<CharSequence, ?, String> joining(CharSequence delimiter) { return joining(delimiter, "", ""); }
    public static Collector<CharSequence, ?, String> joining(CharSequence delimiter, CharSequence prefix, CharSequence suffix) {
      return new $Col<CharSequence, StringJoiner, String>(() -> new StringJoiner(delimiter, prefix, suffix), (j, s) -> j.add(s), (a, b) -> a.merge(b), j -> j.toString());
    }
    public static <T, U, A, R> Collector<T, ?, R> mapping(Function<? super T, ? extends U> mapper, Collector<? super U, A, R> downstream) {
      BiConsumer<A, ? super U> acc = downstream.accumulator();
      return new $Col<T, A, R>(downstream.supplier(), (a, t) -> acc.accept(a, mapper.apply(t)), downstream.combiner(), downstream.finisher());
    }
    public static <T, U, A, R> Collector<T, ?, R> flatMapping(Function<? super T, ? extends Stream<? extends U>> mapper, Collector<? super U, A, R> downstream) {
      BiConsumer<A, ? super U> acc = downstream.accumulator();
      return new $Col<T, A, R>(downstream.supplier(), (a, t) -> { Stream<? extends U> s = mapper.apply(t); if (s != null) s.forEach(u -> acc.accept(a, u)); }, downstream.combiner(), downstream.finisher());
    }
    public static <T, A, R> Collector<T, ?, R> filtering(Predicate<? super T> predicate, Collector<? super T, A, R> downstream) {
      BiConsumer<A, ? super T> acc = downstream.accumulator();
      return new $Col<T, A, R>(downstream.supplier(), (a, t) -> { if (predicate.test(t)) acc.accept(a, t); }, downstream.combiner(), downstream.finisher());
    }
    public static <T, A, R, RR> Collector<T, A, RR> collectingAndThen(Collector<T, A, R> downstream, Function<R, RR> finisher) {
      return new $Col<T, A, RR>(downstream.supplier(), downstream.accumulator(), downstream.combiner(), downstream.finisher().andThen(finisher));
    }
    public static <T> Collector<T, ?, Long> counting() { return summingLong(e -> 1L); }
    public static <T> Collector<T, ?, Optional<T>> minBy(Comparator<? super T> comparator) { return reducing(BinaryOperator.minBy(comparator)); }
    public static <T> Collector<T, ?, Optional<T>> maxBy(Comparator<? super T> comparator) { return reducing(BinaryOperator.maxBy(comparator)); }
    public static <T> Collector<T, ?, Integer> summingInt(ToIntFunction<? super T> mapper) { return new $Col<T, int[], Integer>(() -> new int[1], (a, t) -> { a[0] += mapper.applyAsInt(t); }, (a, b) -> a, a -> a[0]); }
    public static <T> Collector<T, ?, Long> summingLong(ToLongFunction<? super T> mapper) { return new $Col<T, long[], Long>(() -> new long[1], (a, t) -> { a[0] += mapper.applyAsLong(t); }, (a, b) -> a, a -> a[0]); }
    public static <T> Collector<T, ?, Double> summingDouble(ToDoubleFunction<? super T> mapper) { return new $Col<T, $Sum, Double>(() -> new $Sum(), (a, t) -> a.add(mapper.applyAsDouble(t)), (a, b) -> a, a -> a.sum()); }
    public static <T> Collector<T, ?, Double> averagingInt(ToIntFunction<? super T> mapper) { return new $Col<T, long[], Double>(() -> new long[2], (a, t) -> { a[0] += mapper.applyAsInt(t); a[1]++; }, (a, b) -> a, a -> (a[1] == 0) ? 0.0d : (double) a[0] / a[1]); }
    public static <T> Collector<T, ?, Double> averagingLong(ToLongFunction<? super T> mapper) { return new $Col<T, long[], Double>(() -> new long[2], (a, t) -> { a[0] += mapper.applyAsLong(t); a[1]++; }, (a, b) -> a, a -> (a[1] == 0) ? 0.0d : (double) a[0] / a[1]); }
    public static <T> Collector<T, ?, Double> averagingDouble(ToDoubleFunction<? super T> mapper) { return new $Col<T, $Sum, Double>(() -> new $Sum(), (a, t) -> a.add(mapper.applyAsDouble(t)), (a, b) -> a, a -> a.n == 0 ? 0.0d : a.sum() / a.n); }
    public static <T> Collector<T, ?, T> reducing(T identity, BinaryOperator<T> op) { return new $Col<T, Object[], T>(() -> new Object[] {identity}, (a, t) -> { a[0] = op.apply((T) a[0], t); }, (a, b) -> a, a -> (T) a[0]); }
    public static <T> Collector<T, ?, Optional<T>> reducing(BinaryOperator<T> op) {
      return new $Col<T, Object[], Optional<T>>(() -> new Object[2], (a, t) -> { if (a[1] == null) { a[0] = t; a[1] = a; } else a[0] = op.apply((T) a[0], t); }, (a, b) -> a, a -> Optional.ofNullable((T) a[0]));
    }
    public static <T, U> Collector<T, ?, U> reducing(U identity, Function<? super T, ? extends U> mapper, BinaryOperator<U> op) { return new $Col<T, Object[], U>(() -> new Object[] {identity}, (a, t) -> { a[0] = op.apply((U) a[0], mapper.apply(t)); }, (a, b) -> a, a -> (U) a[0]); }
    public static <T, K> Collector<T, ?, Map<K, List<T>>> groupingBy(Function<? super T, ? extends K> classifier) { return groupingBy(classifier, toList()); }
    public static <T, K, A, D> Collector<T, ?, Map<K, D>> groupingBy(Function<? super T, ? extends K> classifier, Collector<? super T, A, D> downstream) { return groupingBy(classifier, () -> new HashMap<K, D>(), downstream); }
    public static <T, K, D, A, M extends Map<K, D>> Collector<T, ?, M> groupingBy(Function<? super T, ? extends K> classifier, Supplier<M> mapFactory, Collector<? super T, A, D> downstream) {
      Supplier<A> sup = downstream.supplier();
      BiConsumer<A, ? super T> acc = downstream.accumulator();
      return new $Col<T, Map<K, A>, M>((Supplier<Map<K, A>>) (Supplier) mapFactory, (m, t) -> {
        K key = Objects.requireNonNull(classifier.apply(t), "element cannot be mapped to a null key");
        A c = m.computeIfAbsent(key, k -> sup.get());
        acc.accept(c, t);
      }, (a, b) -> a, m -> {
        Function<A, D> fin = downstream.finisher();
        ((Map<K, Object>) (Map) m).replaceAll((k, v) -> fin.apply((A) v));
        return (M) (Map) m;
      });
    }
    public static <T> Collector<T, ?, Map<Boolean, List<T>>> partitioningBy(Predicate<? super T> predicate) { return partitioningBy(predicate, toList()); }
    public static <T, D, A> Collector<T, ?, Map<Boolean, D>> partitioningBy(Predicate<? super T> predicate, Collector<? super T, A, D> downstream) {
      BiConsumer<A, ? super T> acc = downstream.accumulator();
      return new $Col<T, Object[], Map<Boolean, D>>(() -> new Object[] {downstream.supplier().get(), downstream.supplier().get()}, (a, t) -> acc.accept((A) a[predicate.test(t) ? 1 : 0], t), (a, b) -> a, a -> {
        Map<Boolean, D> m = new LinkedHashMap<>();
        m.put(false, downstream.finisher().apply((A) a[0]));
        m.put(true, downstream.finisher().apply((A) a[1]));
        return m;
      });
    }
    private static <T, K, U, M extends Map<K, U>> void $put(M m, K k, U u) {
      Objects.requireNonNull(u);
      U old = m.putIfAbsent(k, u);
      if (old != null) throw new IllegalStateException("Duplicate key " + k + " (attempted merging values " + old + " and " + u + ")");
    }
    public static <T, K, U> Collector<T, ?, Map<K, U>> toMap(Function<? super T, ? extends K> keyMapper, Function<? super T, ? extends U> valueMapper) {
      return new $Col<T, Map<K, U>, Map<K, U>>(() -> new HashMap<K, U>(), (m, t) -> $put(m, keyMapper.apply(t), valueMapper.apply(t)), (a, b) -> a, m -> m);
    }
    public static <T, K, U> Collector<T, ?, Map<K, U>> toUnmodifiableMap(Function<? super T, ? extends K> keyMapper, Function<? super T, ? extends U> valueMapper) {
      return new $Col<T, Map<K, U>, Map<K, U>>(() -> new HashMap<K, U>(), (m, t) -> $put(m, keyMapper.apply(t), valueMapper.apply(t)), (a, b) -> a, m -> Map.copyOf(m));
    }
    public static <T, K, U> Collector<T, ?, Map<K, U>> toMap(Function<? super T, ? extends K> keyMapper, Function<? super T, ? extends U> valueMapper, BinaryOperator<U> mergeFunction) {
      return toMap(keyMapper, valueMapper, mergeFunction, () -> new HashMap<K, U>());
    }
    public static <T, K, U, M extends Map<K, U>> Collector<T, ?, M> toMap(Function<? super T, ? extends K> keyMapper, Function<? super T, ? extends U> valueMapper, BinaryOperator<U> mergeFunction, Supplier<M> mapFactory) {
      return new $Col<T, M, M>(mapFactory, (m, t) -> m.merge(keyMapper.apply(t), valueMapper.apply(t), mergeFunction), (a, b) -> a, m -> m);
    }
    public static <T> Collector<T, ?, IntSummaryStatistics> summarizingInt(ToIntFunction<? super T> mapper) { return new $Col<T, IntSummaryStatistics, IntSummaryStatistics>(() -> new IntSummaryStatistics(), (s, t) -> s.accept(mapper.applyAsInt(t)), (a, b) -> a, s -> s); }
    public static <T> Collector<T, ?, LongSummaryStatistics> summarizingLong(ToLongFunction<? super T> mapper) { return new $Col<T, LongSummaryStatistics, LongSummaryStatistics>(() -> new LongSummaryStatistics(), (s, t) -> s.accept(mapper.applyAsLong(t)), (a, b) -> a, s -> s); }
    public static <T> Collector<T, ?, DoubleSummaryStatistics> summarizingDouble(ToDoubleFunction<? super T> mapper) { return new $Col<T, DoubleSummaryStatistics, DoubleSummaryStatistics>(() -> new DoubleSummaryStatistics(), (s, t) -> s.accept(mapper.applyAsDouble(t)), (a, b) -> a, s -> s); }
    public static <T, R1, R2, R> Collector<T, ?, R> teeing(Collector<? super T, ?, R1> downstream1, Collector<? super T, ?, R2> downstream2, BiFunction<? super R1, ? super R2, R> merger) { return $tee((Collector<T, Object, R1>) (Collector) downstream1, (Collector<T, Object, R2>) (Collector) downstream2, merger); }
    private static <T, R1, R2, R> Collector<T, ?, R> $tee(Collector<T, Object, R1> a, Collector<T, Object, R2> b, BiFunction<? super R1, ? super R2, R> merger) {
      BiConsumer<Object, T> x = a.accumulator(), y = b.accumulator();
      return new $Col<T, Object[], R>(() -> new Object[] {a.supplier().get(), b.supplier().get()}, (c, t) -> { x.accept(c[0], t); y.accept(c[1], t); }, (p, q) -> p, c -> merger.apply(a.finisher().apply(c[0]), b.finisher().apply(c[1])));
    }
`;

export const STREAM: Record<string, string> = {
  "java.util.Optional": r`public final class Optional<T> {
    private final T v;
    private static final Optional<?> $E = new Optional<>(null);
    private Optional(T v) { this.v = v; }
    public static <T> Optional<T> empty() { return (Optional<T>) $E; }
    public static <T> Optional<T> of(T value) { return new Optional<>(Objects.requireNonNull(value)); }
    public static <T> Optional<T> ofNullable(T value) { return value == null ? (Optional<T>) $E : new Optional<>(value); }
    public T get() { if (v == null) throw new NoSuchElementException("No value present"); return v; }
    public boolean isPresent() { return v != null; }
    public boolean isEmpty() { return v == null; }
    public void ifPresent(Consumer<? super T> action) { if (v != null) action.accept(v); }
    public void ifPresentOrElse(Consumer<? super T> action, Runnable emptyAction) { if (v != null) action.accept(v); else emptyAction.run(); }
    public Optional<T> filter(Predicate<? super T> predicate) { Objects.requireNonNull(predicate); return v == null || predicate.test(v) ? this : empty(); }
    public <U> Optional<U> map(Function<? super T, ? extends U> mapper) { Objects.requireNonNull(mapper); if (v == null) return empty(); return Optional.ofNullable(mapper.apply(v)); }
    public <U> Optional<U> flatMap(Function<? super T, ? extends Optional<? extends U>> mapper) { Objects.requireNonNull(mapper); if (v == null) return empty(); return (Optional<U>) Objects.requireNonNull(mapper.apply(v)); }
    public Optional<T> or(Supplier<? extends Optional<? extends T>> supplier) { Objects.requireNonNull(supplier); if (v != null) return this; return (Optional<T>) Objects.requireNonNull(supplier.get()); }
    public Stream<T> stream() { if (v == null) return Stream.empty(); return Stream.of(v); }
    public T orElse(T other) { return v != null ? v : other; }
    public T orElseGet(Supplier<? extends T> supplier) { return v != null ? v : supplier.get(); }
    public T orElseThrow() { if (v == null) throw new NoSuchElementException("No value present"); return v; }
    public <X extends Throwable> T orElseThrow(Supplier<? extends X> exceptionSupplier) throws X { if (v != null) return v; throw exceptionSupplier.get(); }
    public boolean equals(Object obj) { return this == obj || obj instanceof Optional<?> o && Objects.equals(v, o.v); }
    public int hashCode() { return Objects.hashCode(v); }
    public String toString() { return v != null ? ("Optional[" + v + "]") : "Optional.empty"; }
  }`,
  "java.util.stream.$Sum": r`final class $Sum {
    double s, c, simple;
    long n;
    void add(double v) { n++; simple += v; double y = v - c; double t = s + y; c = (t - s) - y; s = t; }
    double sum() { double t = s - c; return Double.isNaN(t) && Double.isInfinite(simple) ? simple : t; }
  }`,
  "java.util.stream.Collector": r`public interface Collector<T, A, R> {
    Supplier<A> supplier();
    BiConsumer<A, T> accumulator();
    BinaryOperator<A> combiner();
    Function<A, R> finisher();
    enum Characteristics { CONCURRENT, UNORDERED, IDENTITY_FINISH }
    static <T, R> Collector<T, R, R> of(Supplier<R> supplier, BiConsumer<R, T> accumulator, BinaryOperator<R> combiner, Characteristics... characteristics) { return new $Col<T, R, R>(supplier, accumulator, combiner, x -> x); }
    static <T, A, R> Collector<T, A, R> of(Supplier<A> supplier, BiConsumer<A, T> accumulator, BinaryOperator<A> combiner, Function<A, R> finisher, Characteristics... characteristics) { return new $Col<T, A, R>(supplier, accumulator, combiner, finisher); }
  }`,
  "java.util.stream.$Col": r`final class $Col<T, A, R> implements Collector<T, A, R> {
    final Supplier<A> s;
    final BiConsumer<A, T> a;
    final BinaryOperator<A> c;
    final Function<A, R> f;
    $Col(Supplier<A> s, BiConsumer<A, T> a, BinaryOperator<A> c, Function<A, R> f) { this.s = s; this.a = a; this.c = c; this.f = f; }
    public Supplier<A> supplier() { return s; }
    public BiConsumer<A, T> accumulator() { return a; }
    public BinaryOperator<A> combiner() { return c; }
    public Function<A, R> finisher() { return f; }
  }`,
  "java.util.stream.Collectors": r`public final class Collectors {
    private Collectors() { }
    ${collectorStatics}
  }`,
  "java.util.stream.BaseStream": r`public interface BaseStream<T, S extends BaseStream<T, S>> extends AutoCloseable {
    Iterator<T> iterator();
    boolean isParallel();
    S sequential();
    S parallel();
    S unordered();
    S onClose(Runnable closeHandler);
    void close();
  }`,
  "java.util.stream.Stream": r`public interface Stream<T> extends BaseStream<T, Stream<T>> {
    Stream<T> filter(Predicate<? super T> predicate);
    <R> Stream<R> map(Function<? super T, ? extends R> mapper);
    IntStream mapToInt(ToIntFunction<? super T> mapper);
    LongStream mapToLong(ToLongFunction<? super T> mapper);
    DoubleStream mapToDouble(ToDoubleFunction<? super T> mapper);
    <R> Stream<R> flatMap(Function<? super T, ? extends Stream<? extends R>> mapper);
    IntStream flatMapToInt(Function<? super T, ? extends IntStream> mapper);
    <R> Stream<R> mapMulti(BiConsumer<? super T, ? super Consumer<R>> mapper);
    Stream<T> distinct();
    Stream<T> sorted();
    Stream<T> sorted(Comparator<? super T> comparator);
    Stream<T> peek(Consumer<? super T> action);
    Stream<T> limit(long maxSize);
    Stream<T> skip(long n);
    Stream<T> takeWhile(Predicate<? super T> predicate);
    Stream<T> dropWhile(Predicate<? super T> predicate);
    void forEach(Consumer<? super T> action);
    void forEachOrdered(Consumer<? super T> action);
    Object[] toArray();
    <A> A[] toArray(IntFunction<A[]> generator);
    T reduce(T identity, BinaryOperator<T> accumulator);
    Optional<T> reduce(BinaryOperator<T> accumulator);
    <U> U reduce(U identity, BiFunction<U, ? super T, U> accumulator, BinaryOperator<U> combiner);
    <R> R collect(Supplier<R> supplier, BiConsumer<R, ? super T> accumulator, BiConsumer<R, R> combiner);
    <R, A> R collect(Collector<? super T, A, R> collector);
    List<T> toList();
    Optional<T> min(Comparator<? super T> comparator);
    Optional<T> max(Comparator<? super T> comparator);
    long count();
    boolean anyMatch(Predicate<? super T> predicate);
    boolean allMatch(Predicate<? super T> predicate);
    boolean noneMatch(Predicate<? super T> predicate);
    Optional<T> findFirst();
    Optional<T> findAny();
    static <T> Builder<T> builder() { return new $Pipe.$B<T>(); }
    static <T> Stream<T> empty() { return $Pipe.$of(new ArrayList<T>(0)); }
    static <T> Stream<T> of(T t) { return $Pipe.$of($Imm.$any(new Object[] {t})); }
    static <T> Stream<T> ofNullable(T t) { return t == null ? Stream.empty() : Stream.of(t); }
    static <T> Stream<T> of(T... values) { return Arrays.stream(values); }
    static <T> Stream<T> iterate(T seed, UnaryOperator<T> f) {
      Objects.requireNonNull(f);
      return new $Pipe<T>() {
        boolean on;
        boolean $adv() { if (!on) { on = true; $cur = seed; } else $cur = f.apply((T) $cur); return true; }
      };
    }
    static <T> Stream<T> iterate(T seed, Predicate<? super T> hasNext, UnaryOperator<T> next) {
      Objects.requireNonNull(next);
      Objects.requireNonNull(hasNext);
      return new $Pipe<T>() {
        boolean on, end;
        boolean $adv() {
          if (end) return false;
          if (!on) { on = true; $cur = seed; } else $cur = next.apply((T) $cur);
          if (hasNext.test((T) $cur)) return true;
          end = true;
          return false;
        }
      };
    }
    static <T> Stream<T> generate(Supplier<? extends T> s) {
      Objects.requireNonNull(s);
      return new $Pipe<T>() { boolean $adv() { $cur = s.get(); return true; } };
    }
    static <T> Stream<T> concat(Stream<? extends T> a, Stream<? extends T> b) {
      $Pipe<?> x = (($Pipe<?>) a).$use();
      $Pipe<?> y = (($Pipe<?>) b).$use();
      return new $Pipe<T>() {
        boolean second;
        boolean $adv() {
          if (!second) { if (x.$adv()) { $cur = x.$cur; return true; } second = true; }
          if (!y.$adv()) return false;
          $cur = y.$cur;
          return true;
        }
        long $size() { long p = x.$size(), q = y.$size(); return p < 0 || q < 0 ? -1 : p + q; }
      };
    }
    interface Builder<T> extends Consumer<T> {
      void accept(T t);
      default Builder<T> add(T t) { accept(t); return this; }
      Stream<T> build();
    }
  }`,
  "java.util.stream.$Pipe": r`abstract class $Pipe<T> implements Stream<T> {
    Object $cur;
    boolean $used;
    List<Runnable> $close;
    abstract boolean $adv();
    long $size() { return -1; }
    $Pipe<T> $use() { if ($used) throw new IllegalStateException("stream has already been operated upon or closed"); $used = true; return this; }
    static class $B<T> implements Stream.Builder<T> {
      final List<T> l = new ArrayList<>();
      boolean done;
      public void accept(T t) { if (done) throw new IllegalStateException(); l.add(t); }
      public Stream<T> build() { if (done) throw new IllegalStateException(); done = true; return l.stream(); }
    }
    static <T> Stream<T> $of(Collection<? extends T> c) {
      if (c instanceof ArrayList<? extends T> l) return new $Pipe<T>() {
        int i, n = -1, mod;
        boolean $adv() {
          if (n < 0) { n = l.$n; mod = l.modCount; }
          if (i < n) { $cur = l.$a[i++]; return true; }
          if (l.modCount != mod) throw new ConcurrentModificationException();
          return false;
        }
        long $size() { return l.size(); }
      };
      return new $Pipe<T>() {
        Iterator<? extends T> it;
        boolean $adv() { if (it == null) it = c.iterator(); if (!it.hasNext()) return false; $cur = it.next(); return true; }
        long $size() { return c.size(); }
      };
    }
    public Iterator<T> iterator() {
      $use();
      return new Iterator<T>() {
        boolean ready, end;
        public boolean hasNext() { if (!ready && !end) { if ($adv()) ready = true; else end = true; } return ready; }
        public T next() { if (!hasNext()) throw new NoSuchElementException(); ready = false; return (T) $cur; }
      };
    }
    public boolean isParallel() { return false; }
    public Stream<T> sequential() { return this; }
    public Stream<T> parallel() { return this; }
    public Stream<T> unordered() { return this; }
    public Stream<T> onClose(Runnable h) { if ($close == null) $close = new ArrayList<>(); $close.add(h); return this; }
    public void close() { $used = true; if ($close != null) { List<Runnable> c = $close; $close = null; for (Runnable x : c) x.run(); } }
    <R> Stream<R> $on($Pipe<R> p) { p.$close = $close; return p; }
    public Stream<T> filter(Predicate<? super T> f) {
      Objects.requireNonNull(f);
      $Pipe<T> up = $use();
      return $on(new $Pipe<T>() { boolean $adv() { while (up.$adv()) if (f.test((T) up.$cur)) { $cur = up.$cur; return true; } return false; } });
    }
    public <R> Stream<R> map(Function<? super T, ? extends R> f) {
      Objects.requireNonNull(f);
      $Pipe<T> up = $use();
      return $on(new $Pipe<R>() {
        boolean $adv() { if (!up.$adv()) return false; $cur = f.apply((T) up.$cur); return true; }
        long $size() { return up.$size(); }
      });
    }
    public IntStream mapToInt(ToIntFunction<? super T> f) {
      Objects.requireNonNull(f);
      $Pipe<T> up = $use();
      return new $IntPipe() { boolean $adv() { if (!up.$adv()) return false; $cur = f.applyAsInt((T) up.$cur); return true; } long $size() { return up.$size(); } };
    }
    public LongStream mapToLong(ToLongFunction<? super T> f) {
      Objects.requireNonNull(f);
      $Pipe<T> up = $use();
      return new $LongPipe() { boolean $adv() { if (!up.$adv()) return false; $cur = f.applyAsLong((T) up.$cur); return true; } long $size() { return up.$size(); } };
    }
    public DoubleStream mapToDouble(ToDoubleFunction<? super T> f) {
      Objects.requireNonNull(f);
      $Pipe<T> up = $use();
      return new $DoublePipe() { boolean $adv() { if (!up.$adv()) return false; $cur = f.applyAsDouble((T) up.$cur); return true; } long $size() { return up.$size(); } };
    }
    public <R> Stream<R> flatMap(Function<? super T, ? extends Stream<? extends R>> f) {
      Objects.requireNonNull(f);
      $Pipe<T> up = $use();
      return $on(new $Pipe<R>() {
        $Pipe<?> in;
        boolean $adv() {
          for (;;) {
            if (in != null) { if (in.$adv()) { $cur = in.$cur; return true; } in.close(); in = null; }
            if (!up.$adv()) return false;
            Stream<? extends R> s = f.apply((T) up.$cur);
            if (s != null) in = (($Pipe<?>) s).$use();
          }
        }
      });
    }
    public IntStream flatMapToInt(Function<? super T, ? extends IntStream> f) {
      Objects.requireNonNull(f);
      $Pipe<T> up = $use();
      return new $IntPipe() {
        $IntPipe in;
        boolean $adv() {
          for (;;) {
            if (in != null) { if (in.$adv()) { $cur = in.$cur; return true; } in = null; }
            if (!up.$adv()) return false;
            IntStream s = f.apply((T) up.$cur);
            if (s != null) in = (($IntPipe) s).$use();
          }
        }
      };
    }
    public <R> Stream<R> mapMulti(BiConsumer<? super T, ? super Consumer<R>> f) {
      return flatMap(t -> { List<R> l = new ArrayList<>(); f.accept(t, (Consumer<R>) x -> l.add(x)); return l.stream(); });
    }
    public Stream<T> distinct() {
      $Pipe<T> up = $use();
      return $on(new $Pipe<T>() {
        final Set<Object> seen = new HashSet<>();
        boolean $adv() { while (up.$adv()) if (seen.add(up.$cur)) { $cur = up.$cur; return true; } return false; }
      });
    }
    public Stream<T> sorted() { return sorted(null); }
    public Stream<T> sorted(Comparator<? super T> c) {
      $Pipe<T> up = $use();
      return $on(new $Pipe<T>() {
        ArrayList<Object> l;
        int i;
        boolean $adv() {
          if (l == null) { l = new ArrayList<>(); while (up.$adv()) l.add(up.$cur); Arrays.sort(l.$a, 0, l.$n, (Comparator<Object>) (Comparator) c); }
          if (i >= l.$n) return false;
          $cur = l.$a[i++];
          return true;
        }
        long $size() { return up.$size(); }
      });
    }
    public Stream<T> peek(Consumer<? super T> f) {
      Objects.requireNonNull(f);
      $Pipe<T> up = $use();
      return $on(new $Pipe<T>() {
        boolean $adv() { if (!up.$adv()) return false; $cur = up.$cur; f.accept((T) $cur); return true; }
        long $size() { return up.$size(); }
      });
    }
    public Stream<T> limit(long n) {
      if (n < 0) throw new IllegalArgumentException(Long.toString(n));
      $Pipe<T> up = $use();
      return $on(new $Pipe<T>() {
        long left = n;
        boolean $adv() { if (left <= 0) return false; left--; if (!up.$adv()) { left = 0; return false; } $cur = up.$cur; return true; }
        long $size() { long s = up.$size(); return s < 0 ? -1 : Math.min(s, n); }
      });
    }
    public Stream<T> skip(long n) {
      if (n < 0) throw new IllegalArgumentException(Long.toString(n));
      $Pipe<T> up = $use();
      return $on(new $Pipe<T>() {
        long left = n;
        boolean $adv() { while (left > 0) { left--; if (!up.$adv()) { left = 0; return false; } } if (!up.$adv()) return false; $cur = up.$cur; return true; }
        long $size() { long s = up.$size(); return s < 0 ? -1 : Math.max(0, s - n); }
      });
    }
    public Stream<T> takeWhile(Predicate<? super T> f) {
      Objects.requireNonNull(f);
      $Pipe<T> up = $use();
      return $on(new $Pipe<T>() { boolean end; boolean $adv() { if (end || !up.$adv() || !f.test((T) up.$cur)) { end = true; return false; } $cur = up.$cur; return true; } });
    }
    public Stream<T> dropWhile(Predicate<? super T> f) {
      Objects.requireNonNull(f);
      $Pipe<T> up = $use();
      return $on(new $Pipe<T>() { boolean on; boolean $adv() { while (up.$adv()) if (on || !f.test((T) up.$cur)) { on = true; $cur = up.$cur; return true; } return false; } });
    }
    public void forEach(Consumer<? super T> f) { Objects.requireNonNull(f); $use(); while ($adv()) f.accept((T) $cur); }
    public void forEachOrdered(Consumer<? super T> f) { forEach(f); }
    ArrayList<T> $all() { $use(); ArrayList<T> l = new ArrayList<>(); while ($adv()) l.add((T) $cur); return l; }
    public Object[] toArray() { return $all().toArray(); }
    public <A> A[] toArray(IntFunction<A[]> g) { ArrayList<T> l = $all(); A[] a = g.apply(l.size()); for (int i = 0; i < l.$n; i++) a[i] = (A) l.$a[i]; return a; }
    public T reduce(T identity, BinaryOperator<T> f) { $use(); T x = identity; while ($adv()) x = f.apply(x, (T) $cur); return x; }
    public Optional<T> reduce(BinaryOperator<T> f) { $use(); if (!$adv()) return Optional.empty(); T x = (T) $cur; while ($adv()) x = f.apply(x, (T) $cur); return Optional.of(x); }
    public <U> U reduce(U identity, BiFunction<U, ? super T, U> f, BinaryOperator<U> c) { $use(); U x = identity; while ($adv()) x = f.apply(x, (T) $cur); return x; }
    public <R> R collect(Supplier<R> s, BiConsumer<R, ? super T> f, BiConsumer<R, R> c) { $use(); R x = s.get(); while ($adv()) f.accept(x, (T) $cur); return x; }
    public <R, A> R collect(Collector<? super T, A, R> c) {
      $use();
      A x = c.supplier().get();
      BiConsumer<A, ? super T> f = c.accumulator();
      while ($adv()) f.accept(x, (T) $cur);
      return c.finisher().apply(x);
    }
    public List<T> toList() { return $Imm.$any($all().toArray()); }
    public Optional<T> min(Comparator<? super T> c) { return reduce((a, b) -> c.compare(a, b) <= 0 ? a : b); }
    public Optional<T> max(Comparator<? super T> c) { return reduce((a, b) -> c.compare(a, b) >= 0 ? a : b); }
    public long count() { $use(); long n = $size(); if (n >= 0) return n; n = 0; while ($adv()) n++; return n; }
    public boolean anyMatch(Predicate<? super T> f) { $use(); while ($adv()) if (f.test((T) $cur)) return true; return false; }
    public boolean allMatch(Predicate<? super T> f) { $use(); while ($adv()) if (!f.test((T) $cur)) return false; return true; }
    public boolean noneMatch(Predicate<? super T> f) { return !anyMatch(f); }
    public Optional<T> findFirst() { $use(); return $adv() ? Optional.of((T) $cur) : Optional.empty(); }
    public Optional<T> findAny() { return findFirst(); }
  }`,
};

// ---------- Versões de primitivos ----------
const NAMES: Record<string, string> = { Int: "int", Long: "long", Double: "double" };
for (const [N, p] of Object.entries(NAMES)) {
  const B = N === "Int" ? "Integer" : N;
  const O = `Optional${N}`;
  const others = Object.entries(NAMES).filter(([M]) => M !== N);
  const ap = `applyAs${N}`;
  const avg = N === "Double" ? "s.sum() / s.n" : "(double) t / n";
  STREAM[`java.util.${O}`] = r`public final class ${O} {
    private final boolean on;
    private final ${p} v;
    private ${O}(boolean on, ${p} v) { this.on = on; this.v = v; }
    public static ${O} empty() { return new ${O}(false, 0); }
    public static ${O} of(${p} value) { return new ${O}(true, value); }
    public ${p} getAs${N}() { if (!on) throw new NoSuchElementException("No value present"); return v; }
    public boolean isPresent() { return on; }
    public boolean isEmpty() { return !on; }
    public void ifPresent(${N}Consumer action) { if (on) action.accept(v); }
    public void ifPresentOrElse(${N}Consumer action, Runnable emptyAction) { if (on) action.accept(v); else emptyAction.run(); }
    public ${p} orElse(${p} other) { return on ? v : other; }
    public ${p} orElseGet(${N}Supplier supplier) { return on ? v : supplier.getAs${N}(); }
    public ${p} orElseThrow() { if (!on) throw new NoSuchElementException("No value present"); return v; }
    public <X extends Throwable> ${p} orElseThrow(Supplier<? extends X> exceptionSupplier) throws X { if (on) return v; throw exceptionSupplier.get(); }
    public boolean equals(Object obj) { return obj instanceof ${O} o && on == o.on && (!on || ${B}.compare(v, o.v) == 0); }
    public int hashCode() { return on ? ${B}.hashCode(v) : 0; }
    public String toString() { return on ? ("${O}[" + v + "]") : "${O}.empty"; }
  }`;
  const wide = N === "Double" ? "double" : "long";
  STREAM[`java.util.${N}SummaryStatistics`] =
    r`public class ${N}SummaryStatistics implements ${N}Consumer${N === "Long" ? ", IntConsumer" : ""} {${N === "Long" ? " public void accept(int value) { accept((long) value); }" : ""}
    private long n;
    ${N === "Double" ? "private final java.util.stream.$Sum s = new java.util.stream.$Sum();" : "private long s;"}
    private ${p} lo = ${N === "Double" ? "Double.POSITIVE_INFINITY" : `${B}.MAX_VALUE`};
    private ${p} hi = ${N === "Double" ? "Double.NEGATIVE_INFINITY" : `${B}.MIN_VALUE`};
    public ${N}SummaryStatistics() { }
    public void accept(${p} value) { n++; ${N === "Double" ? "s.add(value)" : "s += value"}; lo = Math.min(lo, value); hi = Math.max(hi, value); }
    public final long getCount() { return n; }
    public final ${wide} getSum() { return ${N === "Double" ? "s.sum()" : "s"}; }
    public final ${p} getMin() { return lo; }
    public final ${p} getMax() { return hi; }
    public final double getAverage() { return n > 0 ? (double) getSum() / n : 0.0d; }
    public String toString() { return String.format(${N === "Double" ? `"%s{count=%d, sum=%f, min=%f, average=%f, max=%f}"` : `"%s{count=%d, sum=%d, min=%d, average=%f, max=%d}"`}, getClass().getSimpleName(), getCount(), getSum(), getMin(), getAverage(), getMax()); }
  }`;
  STREAM[`java.util.PrimitiveIterator`] ??=
    r`public interface PrimitiveIterator<T, C> extends Iterator<T> {
    interface OfInt extends PrimitiveIterator<Integer, IntConsumer> { int nextInt(); default Integer next() { return nextInt(); } }
    interface OfLong extends PrimitiveIterator<Long, LongConsumer> { long nextLong(); default Long next() { return nextLong(); } }
    interface OfDouble extends PrimitiveIterator<Double, DoubleConsumer> { double nextDouble(); default Double next() { return nextDouble(); } }
  }`;
  const S = `${N}Stream`;
  STREAM[`java.util.stream.${S}`] = r`public interface ${S} extends BaseStream<${B}, ${S}> {
    ${S} filter(${N}Predicate predicate);
    ${S} map(${N}UnaryOperator mapper);
    <U> Stream<U> mapToObj(${N}Function<? extends U> mapper);
    ${others.map(([M]) => `${M}Stream mapTo${M}(${N}To${M}Function mapper);`).join("\n    ")}
    ${S} flatMap(${N}Function<? extends ${S}> mapper);
    ${S} distinct();
    ${S} sorted();
    ${S} peek(${N}Consumer action);
    ${S} limit(long maxSize);
    ${S} skip(long n);
    ${S} takeWhile(${N}Predicate predicate);
    ${S} dropWhile(${N}Predicate predicate);
    void forEach(${N}Consumer action);
    void forEachOrdered(${N}Consumer action);
    ${p}[] toArray();
    ${p} reduce(${p} identity, ${N}BinaryOperator op);
    ${O} reduce(${N}BinaryOperator op);
    <R> R collect(Supplier<R> supplier, Obj${N}Consumer<R> accumulator, BiConsumer<R, R> combiner);
    ${p} sum();
    ${O} min();
    ${O} max();
    long count();
    OptionalDouble average();
    ${N}SummaryStatistics summaryStatistics();
    boolean anyMatch(${N}Predicate predicate);
    boolean allMatch(${N}Predicate predicate);
    boolean noneMatch(${N}Predicate predicate);
    ${O} findFirst();
    ${O} findAny();
    Stream<${B}> boxed();
    PrimitiveIterator.Of${N} iterator();
    ${N === "Int" ? "LongStream asLongStream(); DoubleStream asDoubleStream();" : N === "Long" ? "DoubleStream asDoubleStream();" : ""}
    static ${S} empty() { return $${N}Pipe.$of(new ${p}[0], 0, 0); }
    static ${S} of(${p} t) { return $${N}Pipe.$of(new ${p}[] {t}, 0, 1); }
    static ${S} of(${p}... values) { return $${N}Pipe.$of(values, 0, values.length); }
    static ${S} iterate(${p} seed, ${N}UnaryOperator f) {
      Objects.requireNonNull(f);
      return new $${N}Pipe() { boolean on; boolean $adv() { if (!on) { on = true; $cur = seed; } else $cur = f.${ap}($cur); return true; } };
    }
    static ${S} iterate(${p} seed, ${N}Predicate hasNext, ${N}UnaryOperator next) {
      return new $${N}Pipe() {
        boolean on, end;
        boolean $adv() { if (end) return false; if (!on) { on = true; $cur = seed; } else $cur = next.${ap}($cur); if (hasNext.test($cur)) return true; end = true; return false; }
      };
    }
    static ${S} generate(${N}Supplier s) { Objects.requireNonNull(s); return new $${N}Pipe() { boolean $adv() { $cur = s.getAs${N}(); return true; } }; }
    static ${S} concat(${S} a, ${S} b) {
      $${N}Pipe x = (($${N}Pipe) a).$use();
      $${N}Pipe y = (($${N}Pipe) b).$use();
      return new $${N}Pipe() {
        boolean second;
        boolean $adv() { if (!second) { if (x.$adv()) { $cur = x.$cur; return true; } second = true; } if (!y.$adv()) return false; $cur = y.$cur; return true; }
        long $size() { long p = x.$size(), q = y.$size(); return p < 0 || q < 0 ? -1 : p + q; }
      };
    }
    ${
      N === "Double"
        ? ""
        : `static ${S} range(${p} startInclusive, ${p} endExclusive) {
      return new $${N}Pipe() {
        ${p} i = startInclusive;
        boolean $adv() { if (i >= endExclusive) return false; $cur = i++; return true; }
        long $size() { return startInclusive >= endExclusive ? 0 : (long) endExclusive - startInclusive; }
      };
    }
    static ${S} rangeClosed(${p} startInclusive, ${p} endInclusive) {
      return new $${N}Pipe() {
        ${p} i = startInclusive;
        boolean end = startInclusive > endInclusive;
        boolean $adv() { if (end) return false; $cur = i; if (i == endInclusive) end = true; else i++; return true; }
        long $size() { return startInclusive > endInclusive ? 0 : (long) endInclusive - startInclusive + 1; }
      };
    }`
    }
  }`;
  const conv = (M: string, expr: string, pre: string) =>
    `${pre} new $${M}Pipe() { boolean $adv() { if (!up.$adv()) return false; $cur = ${expr}; return true; } long $size() { return up.$size(); } };`;
  STREAM[`java.util.stream.$${N}Pipe`] = r`abstract class $${N}Pipe implements ${S} {
    ${p} $cur;
    boolean $used;
    abstract boolean $adv();
    long $size() { return -1; }
    $${N}Pipe $use() { if ($used) throw new IllegalStateException("stream has already been operated upon or closed"); $used = true; return this; }
    static ${S} $of(${p}[] a, int from, int to) {
      return new $${N}Pipe() { int i = from; boolean $adv() { if (i >= to) return false; $cur = a[i++]; return true; } long $size() { return to - from; } };
    }
    public boolean isParallel() { return false; }
    public ${S} sequential() { return this; }
    public ${S} parallel() { return this; }
    public ${S} unordered() { return this; }
    public ${S} onClose(Runnable h) { return this; }
    public void close() { $used = true; }
    public PrimitiveIterator.Of${N} iterator() {
      $use();
      return new PrimitiveIterator.Of${N}() {
        boolean ready, end;
        public boolean hasNext() { if (!ready && !end) { if ($adv()) ready = true; else end = true; } return ready; }
        public ${p} next${N}() { if (!hasNext()) throw new NoSuchElementException(); ready = false; return $cur; }
      };
    }
    public ${S} filter(${N}Predicate f) { Objects.requireNonNull(f); $${N}Pipe up = $use(); return new $${N}Pipe() { boolean $adv() { while (up.$adv()) if (f.test(up.$cur)) { $cur = up.$cur; return true; } return false; } }; }
    public ${S} map(${N}UnaryOperator f) { Objects.requireNonNull(f); $${N}Pipe up = $use(); ${conv(N, `f.${ap}(up.$cur)`, "return")} }
    ${others.map(([M]) => `public ${M}Stream mapTo${M}(${N}To${M}Function f) { Objects.requireNonNull(f); $${N}Pipe up = $use(); ${conv(M, `f.applyAs${M}(up.$cur)`, "return")} }`).join("\n    ")}
    ${N === "Int" ? `public LongStream asLongStream() { $IntPipe up = $use(); ${conv("Long", "up.$cur", "return")} }` : ""}
    ${N !== "Double" ? `public DoubleStream asDoubleStream() { $${N}Pipe up = $use(); ${conv("Double", "up.$cur", "return")} }` : ""}
    public <U> Stream<U> mapToObj(${N}Function<? extends U> f) { Objects.requireNonNull(f); $${N}Pipe up = $use(); return new $Pipe<U>() { boolean $adv() { if (!up.$adv()) return false; $cur = f.apply(up.$cur); return true; } long $size() { return up.$size(); } }; }
    public Stream<${B}> boxed() { return mapToObj(x -> (${B}) x); }
    public ${S} flatMap(${N}Function<? extends ${S}> f) {
      Objects.requireNonNull(f);
      $${N}Pipe up = $use();
      return new $${N}Pipe() {
        $${N}Pipe in;
        boolean $adv() { for (;;) { if (in != null) { if (in.$adv()) { $cur = in.$cur; return true; } in = null; } if (!up.$adv()) return false; ${S} s = f.apply(up.$cur); if (s != null) in = (($${N}Pipe) s).$use(); } }
      };
    }
    public ${S} distinct() { $${N}Pipe up = $use(); return new $${N}Pipe() { final Set<Object> seen = new HashSet<>(); boolean $adv() { while (up.$adv()) if (seen.add(up.$cur)) { $cur = up.$cur; return true; } return false; } }; }
    public ${S} sorted() {
      $${N}Pipe up = $use();
      return new $${N}Pipe() { ${p}[] a; int i; boolean $adv() { if (a == null) { a = up.$all(); Arrays.sort(a); } if (i >= a.length) return false; $cur = a[i++]; return true; } long $size() { return up.$size(); } };
    }
    public ${S} peek(${N}Consumer f) { Objects.requireNonNull(f); $${N}Pipe up = $use(); return new $${N}Pipe() { boolean $adv() { if (!up.$adv()) return false; $cur = up.$cur; f.accept($cur); return true; } long $size() { return up.$size(); } }; }
    public ${S} limit(long n) {
      if (n < 0) throw new IllegalArgumentException(Long.toString(n));
      $${N}Pipe up = $use();
      return new $${N}Pipe() { long left = n; boolean $adv() { if (left <= 0) return false; left--; if (!up.$adv()) { left = 0; return false; } $cur = up.$cur; return true; } long $size() { long s = up.$size(); return s < 0 ? -1 : Math.min(s, n); } };
    }
    public ${S} skip(long n) {
      if (n < 0) throw new IllegalArgumentException(Long.toString(n));
      $${N}Pipe up = $use();
      return new $${N}Pipe() { long left = n; boolean $adv() { while (left > 0) { left--; if (!up.$adv()) { left = 0; return false; } } if (!up.$adv()) return false; $cur = up.$cur; return true; } long $size() { long s = up.$size(); return s < 0 ? -1 : Math.max(0, s - n); } };
    }
    public ${S} takeWhile(${N}Predicate f) { $${N}Pipe up = $use(); return new $${N}Pipe() { boolean end; boolean $adv() { if (end || !up.$adv() || !f.test(up.$cur)) { end = true; return false; } $cur = up.$cur; return true; } }; }
    public ${S} dropWhile(${N}Predicate f) { $${N}Pipe up = $use(); return new $${N}Pipe() { boolean on; boolean $adv() { while (up.$adv()) if (on || !f.test(up.$cur)) { on = true; $cur = up.$cur; return true; } return false; } }; }
    public void forEach(${N}Consumer f) { Objects.requireNonNull(f); $use(); while ($adv()) f.accept($cur); }
    public void forEachOrdered(${N}Consumer f) { forEach(f); }
    ${p}[] $all() { ${p}[] a = new ${p}[16]; int n = 0; while ($adv()) { if (n == a.length) a = Arrays.copyOf(a, n * 2); a[n++] = $cur; } return Arrays.copyOf(a, n); }
    public ${p}[] toArray() { $use(); return $all(); }
    public ${p} reduce(${p} identity, ${N}BinaryOperator f) { $use(); ${p} x = identity; while ($adv()) x = f.${ap}(x, $cur); return x; }
    public ${O} reduce(${N}BinaryOperator f) { $use(); if (!$adv()) return ${O}.empty(); ${p} x = $cur; while ($adv()) x = f.${ap}(x, $cur); return ${O}.of(x); }
    public <R> R collect(Supplier<R> s, Obj${N}Consumer<R> f, BiConsumer<R, R> c) { $use(); R x = s.get(); while ($adv()) f.accept(x, $cur); return x; }
    ${
      N === "Double"
        ? "private $Sum $s() { $use(); $Sum s = new $Sum(); while ($adv()) s.add($cur); return s; } public double sum() { return $s().sum(); }"
        : `public ${p} sum() { $use(); ${p} s = 0; while ($adv()) s += $cur; return s; }`
    }
    public ${O} min() { return reduce((a, b) -> Math.min(a, b)); }
    public ${O} max() { return reduce((a, b) -> Math.max(a, b)); }
    public long count() { $use(); long n = $size(); if (n >= 0) return n; n = 0; while ($adv()) n++; return n; }
    public OptionalDouble average() { ${
      N === "Double"
        ? `$Sum s = $s(); return s.n > 0 ? OptionalDouble.of(${avg}) : OptionalDouble.empty();`
        : `$use(); long n = 0, t = 0; while ($adv()) { n++; t += $cur; } return n > 0 ? OptionalDouble.of(${avg}) : OptionalDouble.empty();`
    } }
    public ${N}SummaryStatistics summaryStatistics() { $use(); ${N}SummaryStatistics s = new ${N}SummaryStatistics(); while ($adv()) s.accept($cur); return s; }
    public boolean anyMatch(${N}Predicate f) { $use(); while ($adv()) if (f.test($cur)) return true; return false; }
    public boolean allMatch(${N}Predicate f) { $use(); while ($adv()) if (!f.test($cur)) return false; return true; }
    public boolean noneMatch(${N}Predicate f) { return !anyMatch(f); }
    public ${O} findFirst() { $use(); return $adv() ? ${O}.of($cur) : ${O}.empty(); }
    public ${O} findAny() { return findFirst(); }
  }`;
}

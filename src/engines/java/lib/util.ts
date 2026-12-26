// java.util e java.util.function, escritos em Java para o próprio motor. A ordem de iteração de
// HashMap, HashSet, PriorityQueue e a detecção de modificação durante o laço seguem o JDK.
const r = String.raw;

export const UTIL: Record<string, string> = {
  "java.util.Iterator": r`public interface Iterator<E> {
    boolean hasNext();
    E next();
    default void remove() { throw new UnsupportedOperationException("remove"); }
    default void forEachRemaining(Consumer<? super E> action) { while (hasNext()) action.accept(next()); }
  }`,
  "java.util.ListIterator": r`public interface ListIterator<E> extends Iterator<E> {
    boolean hasPrevious();
    E previous();
    int nextIndex();
    int previousIndex();
    void remove();
    void set(E e);
    void add(E e);
  }`,
  "java.util.RandomAccess": r`public interface RandomAccess { }`,
  "java.util.Collection": r`public interface Collection<E> extends Iterable<E> {
    int size();
    boolean isEmpty();
    boolean contains(Object o);
    Object[] toArray();
    <T> T[] toArray(T[] a);
    default <T> T[] toArray(IntFunction<T[]> generator) { return toArray(generator.apply(0)); }
    boolean add(E e);
    boolean remove(Object o);
    boolean containsAll(Collection<?> c);
    boolean addAll(Collection<? extends E> c);
    boolean removeAll(Collection<?> c);
    default boolean removeIf(Predicate<? super E> filter) {
      Objects.requireNonNull(filter);
      boolean removed = false;
      Iterator<E> each = iterator();
      while (each.hasNext()) if (filter.test(each.next())) { each.remove(); removed = true; }
      return removed;
    }
    boolean retainAll(Collection<?> c);
    void clear();
    boolean equals(Object o);
    int hashCode();
    default Stream<E> stream() { return $Pipe.$of(this); }
    default Stream<E> parallelStream() { return stream(); }
  }`,
  "java.util.SequencedCollection": r`public interface SequencedCollection<E> extends Collection<E> {
    SequencedCollection<E> reversed();
    default void addFirst(E e) { throw new UnsupportedOperationException(); }
    default void addLast(E e) { throw new UnsupportedOperationException(); }
    default E getFirst() { return iterator().next(); }
    default E getLast() { return reversed().iterator().next(); }
    default E removeFirst() { Iterator<E> it = iterator(); E e = it.next(); it.remove(); return e; }
    default E removeLast() { Iterator<E> it = reversed().iterator(); E e = it.next(); it.remove(); return e; }
  }`,
  "java.util.AbstractCollection": r`public abstract class AbstractCollection<E> implements Collection<E> {
    protected AbstractCollection() { }
    public abstract Iterator<E> iterator();
    public abstract int size();
    public boolean isEmpty() { return size() == 0; }
    public boolean contains(Object o) {
      Iterator<E> it = iterator();
      if (o == null) { while (it.hasNext()) if (it.next() == null) return true; }
      else while (it.hasNext()) if (o.equals(it.next())) return true;
      return false;
    }
    public Object[] toArray() {
      Object[] r = new Object[size()];
      Iterator<E> it = iterator();
      for (int i = 0; i < r.length && it.hasNext(); i++) r[i] = it.next();
      return r;
    }
    public <T> T[] toArray(T[] a) {
      int n = size();
      T[] r = a.length >= n ? a : Arrays.$like(a, n);
      Iterator<E> it = iterator();
      int i = 0;
      while (it.hasNext()) r[i++] = (T) it.next();
      if (r.length > n) r[n] = null;
      return r;
    }
    public boolean add(E e) { throw new UnsupportedOperationException(); }
    public boolean remove(Object o) {
      Iterator<E> it = iterator();
      while (it.hasNext()) if (Objects.equals(o, it.next())) { it.remove(); return true; }
      return false;
    }
    public boolean containsAll(Collection<?> c) { for (Object e : c) if (!contains(e)) return false; return true; }
    public boolean addAll(Collection<? extends E> c) { boolean m = false; for (E e : c) if (add(e)) m = true; return m; }
    public boolean removeAll(Collection<?> c) {
      Objects.requireNonNull(c);
      boolean m = false;
      Iterator<?> it = iterator();
      while (it.hasNext()) if (c.contains(it.next())) { it.remove(); m = true; }
      return m;
    }
    public boolean retainAll(Collection<?> c) {
      Objects.requireNonNull(c);
      boolean m = false;
      Iterator<E> it = iterator();
      while (it.hasNext()) if (!c.contains(it.next())) { it.remove(); m = true; }
      return m;
    }
    public void clear() { Iterator<E> it = iterator(); while (it.hasNext()) { it.next(); it.remove(); } }
    public String toString() {
      Iterator<E> it = iterator();
      if (!it.hasNext()) return "[]";
      StringBuilder sb = new StringBuilder("[");
      for (;;) {
        E e = it.next();
        sb.append(e == this ? "(this Collection)" : String.valueOf((Object) e));
        if (!it.hasNext()) return sb.append("]").toString();
        sb.append(", ");
      }
    }
  }`,
  "java.util.List": r`public interface List<E> extends SequencedCollection<E> {
    boolean addAll(int index, Collection<? extends E> c);
    default void replaceAll(UnaryOperator<E> operator) {
      ListIterator<E> li = listIterator();
      while (li.hasNext()) li.set(operator.apply(li.next()));
    }
    default void sort(Comparator<? super E> c) {
      Object[] a = toArray();
      Arrays.sort(a, (Comparator) c);
      ListIterator<E> i = listIterator();
      for (Object e : a) { i.next(); i.set((E) e); }
    }
    E get(int index);
    E set(int index, E element);
    void add(int index, E element);
    boolean add(E e);
    E remove(int index);
    boolean remove(Object o);
    int indexOf(Object o);
    int lastIndexOf(Object o);
    ListIterator<E> listIterator();
    ListIterator<E> listIterator(int index);
    List<E> subList(int fromIndex, int toIndex);
    default void addFirst(E e) { add(0, e); }
    default void addLast(E e) { add(e); }
    default E getFirst() { if (isEmpty()) throw new NoSuchElementException(); return get(0); }
    default E getLast() { if (isEmpty()) throw new NoSuchElementException(); return get(size() - 1); }
    default E removeFirst() { if (isEmpty()) throw new NoSuchElementException(); return remove(0); }
    default E removeLast() { if (isEmpty()) throw new NoSuchElementException(); return remove(size() - 1); }
    default List<E> reversed() { return new $Reversed<E>(this); }
    static <E> List<E> of() { return $Imm.$list(new Object[0]); }
    static <E> List<E> of(E e1) { return $Imm.$list(new Object[] {e1}); }
    static <E> List<E> of(E e1, E e2) { return $Imm.$list(new Object[] {e1, e2}); }
    static <E> List<E> of(E e1, E e2, E e3) { return $Imm.$list(new Object[] {e1, e2, e3}); }
    static <E> List<E> of(E e1, E e2, E e3, E e4) { return $Imm.$list(new Object[] {e1, e2, e3, e4}); }
    static <E> List<E> of(E e1, E e2, E e3, E e4, E e5) { return $Imm.$list(new Object[] {e1, e2, e3, e4, e5}); }
    static <E> List<E> of(E e1, E e2, E e3, E e4, E e5, E e6) { return $Imm.$list(new Object[] {e1, e2, e3, e4, e5, e6}); }
    static <E> List<E> of(E e1, E e2, E e3, E e4, E e5, E e6, E e7) { return $Imm.$list(new Object[] {e1, e2, e3, e4, e5, e6, e7}); }
    static <E> List<E> of(E e1, E e2, E e3, E e4, E e5, E e6, E e7, E e8) { return $Imm.$list(new Object[] {e1, e2, e3, e4, e5, e6, e7, e8}); }
    static <E> List<E> of(E e1, E e2, E e3, E e4, E e5, E e6, E e7, E e8, E e9) { return $Imm.$list(new Object[] {e1, e2, e3, e4, e5, e6, e7, e8, e9}); }
    static <E> List<E> of(E e1, E e2, E e3, E e4, E e5, E e6, E e7, E e8, E e9, E e10) { return $Imm.$list(new Object[] {e1, e2, e3, e4, e5, e6, e7, e8, e9, e10}); }
    static <E> List<E> of(E... elements) { return $Imm.$list(((Object[]) elements).clone()); }
    static <E> List<E> copyOf(Collection<? extends E> coll) { return coll instanceof $Imm && !(($Imm) coll).$nulls ? (List<E>) coll : $Imm.$list(coll.toArray()); }
  }`,
  "java.util.AbstractList": r`public abstract class AbstractList<E> extends AbstractCollection<E> implements List<E> {
    protected int modCount = 0;
    protected AbstractList() { }
    public boolean add(E e) { add(size(), e); return true; }
    public abstract E get(int index);
    public E set(int index, E element) { throw new UnsupportedOperationException(); }
    public void add(int index, E element) { throw new UnsupportedOperationException(); }
    public E remove(int index) { throw new UnsupportedOperationException(); }
    public int indexOf(Object o) { int n = size(); for (int i = 0; i < n; i++) if (Objects.equals(o, get(i))) return i; return -1; }
    public int lastIndexOf(Object o) { for (int i = size() - 1; i >= 0; i--) if (Objects.equals(o, get(i))) return i; return -1; }
    public boolean contains(Object o) { return indexOf(o) >= 0; }
    public void clear() { removeRange(0, size()); }
    protected void removeRange(int fromIndex, int toIndex) { for (int i = toIndex - 1; i >= fromIndex; i--) remove(i); }
    public boolean addAll(int index, Collection<? extends E> c) {
      if (index < 0 || index > size()) throw new IndexOutOfBoundsException("Index: " + index + ", Size: " + size());
      boolean m = false;
      for (E e : c) { add(index++, e); m = true; }
      return m;
    }
    public Iterator<E> iterator() { return new $Itr<E>(this, 0); }
    public ListIterator<E> listIterator() { return listIterator(0); }
    public ListIterator<E> listIterator(int index) {
      if (index < 0 || index > size()) throw new IndexOutOfBoundsException("Index: " + index);
      return new $Itr<E>(this, index);
    }
    int $mod() { return modCount; }
    static class $Itr<E> implements ListIterator<E> {
      final AbstractList<E> l;
      int cursor;
      int last = -1;
      int mod;
      $Itr(AbstractList<E> l, int i) { this.l = l; cursor = i; mod = l.$mod(); }
      public boolean hasNext() { return cursor != l.size(); }
      public E next() {
        check();
        int i = cursor;
        if (i >= l.size()) throw new NoSuchElementException();
        E e = l.get(i);
        last = i;
        cursor = i + 1;
        return e;
      }
      public boolean hasPrevious() { return cursor != 0; }
      public E previous() {
        check();
        int i = cursor - 1;
        if (i < 0) throw new NoSuchElementException();
        E e = l.get(i);
        last = cursor = i;
        return e;
      }
      public int nextIndex() { return cursor; }
      public int previousIndex() { return cursor - 1; }
      public void remove() {
        if (last < 0) throw new IllegalStateException();
        check();
        l.remove(last);
        if (last < cursor) cursor--;
        last = -1;
        mod = l.$mod();
      }
      public void set(E e) { if (last < 0) throw new IllegalStateException(); check(); l.set(last, e); mod = l.$mod(); }
      public void add(E e) { check(); l.add(cursor++, e); last = -1; mod = l.$mod(); }
      void check() { if (l.$mod() != mod) throw new ConcurrentModificationException(); }
    }
    public List<E> subList(int fromIndex, int toIndex) {
      if (fromIndex < 0) throw new IndexOutOfBoundsException("fromIndex = " + fromIndex);
      if (toIndex > size()) throw new IndexOutOfBoundsException("toIndex = " + toIndex);
      if (fromIndex > toIndex) throw new IllegalArgumentException("fromIndex(" + fromIndex + ") > toIndex(" + toIndex + ")");
      return new $Sub<E>(this, fromIndex, toIndex);
    }
    static class $Sub<E> extends AbstractList<E> implements RandomAccess {
      final AbstractList<E> p;
      final int off;
      int n;
      $Sub(AbstractList<E> p, int a, int b) { this.p = p; off = a; n = b - a; modCount = p.$mod(); }
      void check() { if (p.$mod() != modCount) throw new ConcurrentModificationException(); }
      int $mod() { return p.$mod(); }
      public int size() { check(); return n; }
      public E get(int i) { Objects.checkIndex(i, n); check(); return p.get(off + i); }
      public E set(int i, E e) { Objects.checkIndex(i, n); check(); return p.set(off + i, e); }
      public void add(int i, E e) {
        if (i < 0 || i > n) throw new IndexOutOfBoundsException("Index: " + i + ", Size: " + n);
        check(); p.add(off + i, e); modCount = p.$mod(); n++;
      }
      public E remove(int i) { Objects.checkIndex(i, n); check(); E e = p.remove(off + i); modCount = p.$mod(); n--; return e; }
    }
    public boolean equals(Object o) {
      if (o == this) return true;
      if (!(o instanceof List<?> b) || b.size() != size()) return false;
      Iterator<E> x = iterator();
      Iterator<?> y = b.iterator();
      while (x.hasNext() && y.hasNext()) if (!Objects.equals(x.next(), y.next())) return false;
      return !(x.hasNext() || y.hasNext());
    }
    public int hashCode() { int h = 1; for (E e : this) h = 31 * h + (e == null ? 0 : e.hashCode()); return h; }
  }`,
  "java.util.$Reversed": r`class $Reversed<E> extends AbstractList<E> {
    final List<E> l;
    $Reversed(List<E> l) { this.l = l; }
    public int size() { return l.size(); }
    public E get(int i) { Objects.checkIndex(i, l.size()); return l.get(l.size() - 1 - i); }
    public E set(int i, E e) { return l.set(l.size() - 1 - i, e); }
    public void add(int i, E e) { l.add(l.size() - i, e); }
    public E remove(int i) { Objects.checkIndex(i, l.size()); return l.remove(l.size() - 1 - i); }
    public List<E> reversed() { return l; }
  }`,
  "java.util.$Imm": r`final class $Imm<E> extends AbstractList<E> implements RandomAccess {
    final Object[] a;
    final boolean $nulls;
    $Imm(Object[] a, boolean nulls) { this.a = a; $nulls = nulls; }
    static <E> List<E> $list(Object[] a) { for (Object o : a) Objects.requireNonNull(o); return new $Imm<E>(a, false); }
    static <E> List<E> $any(Object[] a) { return new $Imm<E>(a, true); }
    public int size() { return a.length; }
    public E get(int i) {
      if (a.length > 0 && a.length < 3 && (i < 0 || i >= a.length)) throw new IndexOutOfBoundsException("Index: " + i + " Size: " + a.length);
      return (E) a[i];
    }
    public boolean contains(Object o) { if (!$nulls) Objects.requireNonNull(o); return super.indexOf(o) >= 0; }
    public int indexOf(Object o) { if (!$nulls) Objects.requireNonNull(o); return super.indexOf(o); }
    public int lastIndexOf(Object o) { if (!$nulls) Objects.requireNonNull(o); return super.lastIndexOf(o); }
    public Object[] toArray() { Object[] r = new Object[a.length]; System.arraycopy(a, 0, r, 0, a.length); return r; }
    static UnsupportedOperationException no() { return new UnsupportedOperationException(); }
    public boolean add(E e) { throw no(); }
    public boolean addAll(Collection<? extends E> c) { throw no(); }
    public boolean addAll(int i, Collection<? extends E> c) { throw no(); }
    public void clear() { throw no(); }
    public boolean remove(Object o) { throw no(); }
    public boolean removeAll(Collection<?> c) { throw no(); }
    public boolean removeIf(Predicate<? super E> f) { throw no(); }
    public boolean retainAll(Collection<?> c) { throw no(); }
    public void replaceAll(UnaryOperator<E> f) { throw no(); }
    public void sort(Comparator<? super E> c) { throw no(); }
    public void addFirst(E e) { throw no(); }
    public void addLast(E e) { throw no(); }
    public E removeFirst() { throw no(); }
    public E removeLast() { throw no(); }
    public ListIterator<E> listIterator(int index) {
      ListIterator<E> it = super.listIterator(index);
      return new ListIterator<E>() {
        public boolean hasNext() { return it.hasNext(); }
        public E next() { return it.next(); }
        public boolean hasPrevious() { return it.hasPrevious(); }
        public E previous() { return it.previous(); }
        public int nextIndex() { return it.nextIndex(); }
        public int previousIndex() { return it.previousIndex(); }
        public void remove() { throw no(); }
        public void set(E e) { throw no(); }
        public void add(E e) { throw no(); }
      };
    }
    public Iterator<E> iterator() { return listIterator(0); }
  }`,
  "java.util.ArrayList": r`public class ArrayList<E> extends AbstractList<E> implements List<E>, RandomAccess, Cloneable, java.io.Serializable {
    Object[] $a;
    int $n;
    public ArrayList() { $a = new Object[10]; }
    public ArrayList(int initialCapacity) {
      if (initialCapacity < 0) throw new IllegalArgumentException("Illegal Capacity: " + initialCapacity);
      $a = new Object[Math.min(initialCapacity, 1024)];
    }
    public ArrayList(Collection<? extends E> c) { $a = c.toArray(); $n = $a.length; }
    static <E> ArrayList<E> $wrap(Object[] a, int n) { ArrayList<E> l = new ArrayList<>(0); l.$a = a; l.$n = n; return l; }
    public void trimToSize() { }
    public void ensureCapacity(int minCapacity) { }
    private void $grow(int min) {
      Object[] b = new Object[Math.max(min, $a.length + ($a.length >> 1) + 1)];
      System.arraycopy($a, 0, b, 0, $n);
      $a = b;
    }
    public int size() { return $n; }
    public boolean isEmpty() { return $n == 0; }
    public E get(int index) { if (index < 0 || index >= $n) Objects.checkIndex(index, $n); return (E) $a[index]; }
    public E set(int index, E element) { Objects.checkIndex(index, $n); E old = (E) $a[index]; $a[index] = element; return old; }
    public boolean add(E e) { modCount++; if ($n == $a.length) $grow($n + 1); $a[$n++] = e; return true; }
    public void add(int index, E element) {
      if (index > $n || index < 0) throw new IndexOutOfBoundsException("Index: " + index + ", Size: " + $n);
      modCount++;
      if ($n == $a.length) $grow($n + 1);
      System.arraycopy($a, index, $a, index + 1, $n - index);
      $a[index] = element;
      $n++;
    }
    public E remove(int index) { Objects.checkIndex(index, $n); E old = (E) $a[index]; $drop(index); return old; }
    private void $drop(int i) { modCount++; System.arraycopy($a, i + 1, $a, i, $n - i - 1); $a[--$n] = null; }
    public boolean remove(Object o) { int i = indexOf(o); if (i < 0) return false; $drop(i); return true; }
    public int indexOf(Object o) {
      if (o == null) { for (int i = 0; i < $n; i++) if ($a[i] == null) return i; }
      else for (int i = 0; i < $n; i++) if (o.equals($a[i])) return i;
      return -1;
    }
    public void clear() { modCount++; $a = new Object[10]; $n = 0; }
    public boolean addAll(Collection<? extends E> c) { return $ins($n, c); }
    public boolean addAll(int index, Collection<? extends E> c) {
      if (index > $n || index < 0) throw new IndexOutOfBoundsException("Index: " + index + ", Size: " + $n);
      return $ins(index, c);
    }
    private boolean $ins(int index, Collection<? extends E> c) {
      Object[] b = c.toArray();
      modCount++;
      if (b.length == 0) return false;
      if ($n + b.length > $a.length) $grow($n + b.length);
      System.arraycopy($a, index, $a, index + b.length, $n - index);
      System.arraycopy(b, 0, $a, index, b.length);
      $n += b.length;
      return true;
    }
    protected void removeRange(int from, int to) {
      modCount++;
      System.arraycopy($a, to, $a, from, $n - to);
      int m = $n - (to - from);
      for (int i = m; i < $n; i++) $a[i] = null;
      $n = m;
    }
    private boolean $keep(Predicate<Object> drop) {
      int mod = modCount;
      boolean[] del = new boolean[$n];
      int n = $n;
      int k = 0;
      for (int i = 0; i < n; i++) if (drop.test($a[i])) { del[i] = true; k++; }
      if (modCount != mod) throw new ConcurrentModificationException();
      if (k == 0) return false;
      int j = 0;
      for (int i = 0; i < n; i++) if (!del[i]) $a[j++] = $a[i];
      for (int i = j; i < n; i++) $a[i] = null;
      $n = j;
      modCount++;
      return true;
    }
    public boolean removeIf(Predicate<? super E> filter) { Objects.requireNonNull(filter); return $keep(e -> filter.test((E) e)); }
    public boolean removeAll(Collection<?> c) { Objects.requireNonNull(c); return $keep(e -> c.contains(e)); }
    public boolean retainAll(Collection<?> c) { Objects.requireNonNull(c); return $keep(e -> !c.contains(e)); }
    public void forEach(Consumer<? super E> action) {
      Objects.requireNonNull(action);
      int mod = modCount;
      int n = $n;
      for (int i = 0; modCount == mod && i < n; i++) action.accept((E) $a[i]);
      if (modCount != mod) throw new ConcurrentModificationException();
    }
    public void replaceAll(UnaryOperator<E> operator) {
      Objects.requireNonNull(operator);
      int mod = modCount;
      int n = $n;
      for (int i = 0; modCount == mod && i < n; i++) $a[i] = operator.apply((E) $a[i]);
      if (modCount != mod) throw new ConcurrentModificationException();
    }
    public void sort(Comparator<? super E> c) {
      int mod = modCount;
      Arrays.sort((E[]) $a, 0, $n, c);
      if (modCount != mod) throw new ConcurrentModificationException();
      modCount++;
    }
    public Object[] toArray() { Object[] b = new Object[$n]; System.arraycopy($a, 0, b, 0, $n); return b; }
    public Iterator<E> iterator() { return new $It<E>(this); }
    static class $It<E> implements Iterator<E> {
      final ArrayList<E> l;
      int cursor;
      int last = -1;
      int mod;
      $It(ArrayList<E> l) { this.l = l; mod = l.modCount; }
      public boolean hasNext() { return cursor != l.$n; }
      public E next() {
        if (l.modCount != mod) throw new ConcurrentModificationException();
        int i = cursor;
        if (i >= l.$n) throw new NoSuchElementException();
        cursor = i + 1;
        last = i;
        return (E) l.$a[i];
      }
      public void remove() {
        if (last < 0) throw new IllegalStateException();
        if (l.modCount != mod) throw new ConcurrentModificationException();
        l.remove(last);
        cursor = last;
        last = -1;
        mod = l.modCount;
      }
    }
    public Object clone() { return new ArrayList<E>(this); }
  }`,
  "java.util.Vector": r`public class Vector<E> extends ArrayList<E> {
    public Vector() { }
    public Vector(int initialCapacity) { super(initialCapacity); }
    public Vector(Collection<? extends E> c) { super(c); }
    public E get(int index) { if (index >= $n) throw new ArrayIndexOutOfBoundsException("Array index out of range: " + index); return super.get(index); }
    public void addElement(E obj) { add(obj); }
    public E elementAt(int index) { if (index >= $n) throw new ArrayIndexOutOfBoundsException(index + " >= " + $n); return super.get(index); }
    public E firstElement() { if ($n == 0) throw new NoSuchElementException(); return super.get(0); }
    public E lastElement() { if ($n == 0) throw new NoSuchElementException(); return super.get($n - 1); }
    public void removeAllElements() { clear(); }
  }`,
  "java.util.Stack": r`public class Stack<E> extends Vector<E> {
    public Stack() { }
    public E push(E item) { add(item); return item; }
    public E pop() { E e = peek(); remove(size() - 1); return e; }
    public E peek() { if (size() == 0) throw new EmptyStackException(); return elementAt(size() - 1); }
    public boolean empty() { return size() == 0; }
    public int search(Object o) { int i = lastIndexOf(o); return i >= 0 ? size() - i : -1; }
  }`,
  "java.util.Queue": r`public interface Queue<E> extends Collection<E> {
    boolean add(E e);
    boolean offer(E e);
    E remove();
    E poll();
    E element();
    E peek();
  }`,
  "java.util.Deque": r`public interface Deque<E> extends Queue<E>, SequencedCollection<E> {
    void addFirst(E e);
    void addLast(E e);
    boolean offerFirst(E e);
    boolean offerLast(E e);
    E removeFirst();
    E removeLast();
    E pollFirst();
    E pollLast();
    E getFirst();
    E getLast();
    E peekFirst();
    E peekLast();
    boolean removeFirstOccurrence(Object o);
    boolean removeLastOccurrence(Object o);
    void push(E e);
    E pop();
    boolean remove(Object o);
    Iterator<E> descendingIterator();
    default Deque<E> reversed() { ArrayDeque<E> d = new ArrayDeque<>(); for (E e : this) d.addFirst(e); return d; }
  }`,
  "java.util.LinkedList": r`public class LinkedList<E> extends AbstractList<E> implements List<E>, Deque<E>, Cloneable, java.io.Serializable {
    static class $N { Object v; $N a; $N b; }
    $N $h;
    $N $t;
    int $n;
    public LinkedList() { }
    public LinkedList(Collection<? extends E> c) { addAll(c); }
    $N $node(int i) {
      if (i < ($n >> 1)) { $N x = $h; for (int k = 0; k < i; k++) x = x.b; return x; }
      $N x = $t; for (int k = $n - 1; k > i; k--) x = x.a; return x;
    }
    void $link($N before, E e) {
      $N x = new $N();
      x.v = e;
      x.b = before;
      x.a = before == null ? $t : before.a;
      if (x.a == null) $h = x; else x.a.b = x;
      if (before == null) $t = x; else before.a = x;
      $n++; modCount++;
    }
    E $unlink($N x) {
      if (x.a == null) $h = x.b; else x.a.b = x.b;
      if (x.b == null) $t = x.a; else x.b.a = x.a;
      $n--; modCount++;
      return (E) x.v;
    }
    void $chk(int i) { if (i < 0 || i >= $n) throw new IndexOutOfBoundsException("Index: " + i + ", Size: " + $n); }
    public int size() { return $n; }
    public E get(int index) { $chk(index); return (E) $node(index).v; }
    public E set(int index, E element) { $chk(index); $N x = $node(index); E o = (E) x.v; x.v = element; return o; }
    public boolean add(E e) { $link(null, e); return true; }
    public void add(int index, E element) {
      if (index < 0 || index > $n) throw new IndexOutOfBoundsException("Index: " + index + ", Size: " + $n);
      $link(index == $n ? null : $node(index), element);
    }
    public boolean addAll(Collection<? extends E> c) { return addAll($n, c); }
    public E remove(int index) { $chk(index); return $unlink($node(index)); }
    public boolean remove(Object o) { return removeFirstOccurrence(o); }
    public int indexOf(Object o) { int i = 0; for ($N x = $h; x != null; x = x.b) { if (Objects.equals(o, x.v)) return i; i++; } return -1; }
    public void clear() { $h = $t = null; $n = 0; modCount++; }
    public void addFirst(E e) { $link($h, e); }
    public void addLast(E e) { $link(null, e); }
    public boolean offer(E e) { return add(e); }
    public boolean offerFirst(E e) { addFirst(e); return true; }
    public boolean offerLast(E e) { addLast(e); return true; }
    public E getFirst() { if ($h == null) throw new NoSuchElementException(); return (E) $h.v; }
    public E getLast() { if ($t == null) throw new NoSuchElementException(); return (E) $t.v; }
    public E removeFirst() { if ($h == null) throw new NoSuchElementException(); return $unlink($h); }
    public E removeLast() { if ($t == null) throw new NoSuchElementException(); return $unlink($t); }
    public E remove() { return removeFirst(); }
    public E element() { return getFirst(); }
    public E peek() { return $h == null ? null : (E) $h.v; }
    public E poll() { return $h == null ? null : $unlink($h); }
    public E peekFirst() { return peek(); }
    public E peekLast() { return $t == null ? null : (E) $t.v; }
    public E pollFirst() { return poll(); }
    public E pollLast() { return $t == null ? null : $unlink($t); }
    public void push(E e) { addFirst(e); }
    public E pop() { return removeFirst(); }
    public boolean removeFirstOccurrence(Object o) { for ($N x = $h; x != null; x = x.b) if (Objects.equals(o, x.v)) { $unlink(x); return true; } return false; }
    public boolean removeLastOccurrence(Object o) { for ($N x = $t; x != null; x = x.a) if (Objects.equals(o, x.v)) { $unlink(x); return true; } return false; }
    public LinkedList<E> reversed() { LinkedList<E> l = new LinkedList<>(); for (E e : this) l.addFirst(e); return l; }
    public Iterator<E> iterator() { return listIterator(0); }
    public Iterator<E> descendingIterator() {
      ListIterator<E> it = listIterator($n);
      return new Iterator<E>() {
        public boolean hasNext() { return it.hasPrevious(); }
        public E next() { return it.previous(); }
        public void remove() { it.remove(); }
      };
    }
    public ListIterator<E> listIterator(int index) {
      if (index < 0 || index > $n) throw new IndexOutOfBoundsException("Index: " + index + ", Size: " + $n);
      return new $It<E>(this, index);
    }
    static class $It<E> implements ListIterator<E> {
      final LinkedList<E> l;
      $N next;
      $N last;
      int i;
      int mod;
      $It(LinkedList<E> l, int i) { this.l = l; this.i = i; next = i == l.$n ? null : l.$node(i); mod = l.modCount; }
      void check() { if (l.modCount != mod) throw new ConcurrentModificationException(); }
      public boolean hasNext() { return i < l.$n; }
      public E next() { check(); if (!hasNext()) throw new NoSuchElementException(); last = next; next = next.b; i++; return (E) last.v; }
      public boolean hasPrevious() { return i > 0; }
      public E previous() { check(); if (i <= 0) throw new NoSuchElementException(); last = next = next == null ? l.$t : next.a; i--; return (E) last.v; }
      public int nextIndex() { return i; }
      public int previousIndex() { return i - 1; }
      public void remove() {
        check();
        if (last == null) throw new IllegalStateException();
        $N n = last.b;
        l.$unlink(last);
        if (next == last) next = n; else i--;
        last = null;
        mod = l.modCount;
      }
      public void set(E e) { if (last == null) throw new IllegalStateException(); check(); last.v = e; }
      public void add(E e) { check(); last = null; l.$link(next, e); i++; mod = l.modCount; }
    }
  }`,
  "java.util.ArrayDeque": r`public class ArrayDeque<E> extends AbstractCollection<E> implements Deque<E>, Cloneable, java.io.Serializable {
    Object[] $a = new Object[16];
    int $h;
    int $n;
    public ArrayDeque() { }
    public ArrayDeque(int numElements) { }
    public ArrayDeque(Collection<? extends E> c) { for (E e : c) addLast(e); }
    E $at(int i) { return (E) $a[($h + i) & ($a.length - 1)]; }
    void $grow() {
      Object[] b = new Object[$a.length * 2];
      for (int i = 0; i < $n; i++) b[i] = $at(i);
      $a = b;
      $h = 0;
    }
    public void addFirst(E e) {
      if (e == null) throw new NullPointerException();
      if ($n == $a.length) $grow();
      $h = ($h - 1) & ($a.length - 1);
      $a[$h] = e;
      $n++;
    }
    public void addLast(E e) {
      if (e == null) throw new NullPointerException();
      if ($n == $a.length) $grow();
      $a[($h + $n) & ($a.length - 1)] = e;
      $n++;
    }
    public E pollFirst() { if ($n == 0) return null; E e = (E) $a[$h]; $a[$h] = null; $h = ($h + 1) & ($a.length - 1); $n--; return e; }
    public E pollLast() { if ($n == 0) return null; int i = ($h + $n - 1) & ($a.length - 1); E e = (E) $a[i]; $a[i] = null; $n--; return e; }
    public boolean offerFirst(E e) { addFirst(e); return true; }
    public boolean offerLast(E e) { addLast(e); return true; }
    public E removeFirst() { E e = pollFirst(); if (e == null) throw new NoSuchElementException(); return e; }
    public E removeLast() { E e = pollLast(); if (e == null) throw new NoSuchElementException(); return e; }
    public E getFirst() { if ($n == 0) throw new NoSuchElementException(); return $at(0); }
    public E getLast() { if ($n == 0) throw new NoSuchElementException(); return $at($n - 1); }
    public E peekFirst() { return $n == 0 ? null : $at(0); }
    public E peekLast() { return $n == 0 ? null : $at($n - 1); }
    void $del(int i) {
      for (int k = i; k < $n - 1; k++) $a[($h + k) & ($a.length - 1)] = $at(k + 1);
      $a[($h + $n - 1) & ($a.length - 1)] = null;
      $n--;
    }
    public boolean removeFirstOccurrence(Object o) { for (int i = 0; i < $n; i++) if ($at(i).equals(o)) { $del(i); return true; } return false; }
    public boolean removeLastOccurrence(Object o) { for (int i = $n - 1; i >= 0; i--) if ($at(i).equals(o)) { $del(i); return true; } return false; }
    public boolean add(E e) { addLast(e); return true; }
    public boolean offer(E e) { addLast(e); return true; }
    public E remove() { return removeFirst(); }
    public E poll() { return pollFirst(); }
    public E element() { return getFirst(); }
    public E peek() { return peekFirst(); }
    public void push(E e) { addFirst(e); }
    public E pop() { return removeFirst(); }
    public boolean remove(Object o) { return removeFirstOccurrence(o); }
    public int size() { return $n; }
    public boolean isEmpty() { return $n == 0; }
    public void clear() { $a = new Object[16]; $h = 0; $n = 0; }
    public ArrayDeque<E> clone() { return new ArrayDeque<E>(this); }
    public Iterator<E> iterator() { return new $It<E>(this, false); }
    public Iterator<E> descendingIterator() { return new $It<E>(this, true); }
    static class $It<E> implements Iterator<E> {
      final ArrayDeque<E> d;
      final boolean rev;
      int i;
      int left;
      int last = -1;
      $It(ArrayDeque<E> d, boolean rev) { this.d = d; this.rev = rev; i = rev ? d.$n - 1 : 0; left = d.$n; }
      public boolean hasNext() { return left > 0; }
      public E next() {
        if (left <= 0) throw new NoSuchElementException();
        if (i < 0 || i >= d.$n) throw new ConcurrentModificationException();
        E e = d.$at(i);
        last = i;
        i += rev ? -1 : 1;
        left--;
        return e;
      }
      public void remove() { if (last < 0) throw new IllegalStateException(); d.$del(last); if (!rev) i--; last = -1; }
    }
  }`,
  "java.util.AbstractQueue": r`public abstract class AbstractQueue<E> extends AbstractCollection<E> implements Queue<E> {
    protected AbstractQueue() { }
    public boolean add(E e) { if (offer(e)) return true; throw new IllegalStateException("Queue full"); }
    public E remove() { E x = poll(); if (x != null) return x; throw new NoSuchElementException(); }
    public E element() { E x = peek(); if (x != null) return x; throw new NoSuchElementException(); }
    public void clear() { while (poll() != null) ; }
  }`,
  "java.util.PriorityQueue": r`public class PriorityQueue<E> extends AbstractQueue<E> implements java.io.Serializable {
    Object[] $q = new Object[11];
    int $n;
    int $mod;
    final Comparator<Object> $c;
    public PriorityQueue() { $c = null; }
    public PriorityQueue(int initialCapacity) { this(initialCapacity, null); }
    public PriorityQueue(Comparator<? super E> comparator) { $c = (Comparator<Object>) comparator; }
    public PriorityQueue(int initialCapacity, Comparator<? super E> comparator) {
      if (initialCapacity < 1) throw new IllegalArgumentException();
      $c = (Comparator<Object>) comparator;
    }
    public PriorityQueue(Collection<? extends E> c) {
      $c = c instanceof PriorityQueue<?> p ? p.$c : c instanceof SortedSet<?> s ? (Comparator<Object>) (Comparator) s.comparator() : null;
      $q = c.toArray();
      for (Object o : $q) Objects.requireNonNull(o);
      $n = $q.length;
      if ($q.length == 0) $q = new Object[1];
      for (int i = ($n >>> 1) - 1; i >= 0; i--) $down(i, $q[i]);
    }
    int $cmp(Object a, Object b) { return $c == null ? ((Comparable<Object>) a).compareTo(b) : $c.compare(a, b); }
    void $up(int k, Object x) {
      while (k > 0) {
        int p = (k - 1) >>> 1;
        if ($cmp(x, $q[p]) >= 0) break;
        $q[k] = $q[p];
        k = p;
      }
      $q[k] = x;
    }
    void $down(int k, Object x) {
      int half = $n >>> 1;
      while (k < half) {
        int f = (k << 1) + 1;
        if (f + 1 < $n && $cmp($q[f], $q[f + 1]) > 0) f++;
        if ($cmp(x, $q[f]) <= 0) break;
        $q[k] = $q[f];
        k = f;
      }
      $q[k] = x;
    }
    public boolean add(E e) { return offer(e); }
    public boolean offer(E e) {
      if (e == null) throw new NullPointerException();
      $mod++;
      if ($n == $q.length) $q = Arrays.copyOf($q, $n * 2 + 2);
      if ($n == 0) $cmp(e, e);
      $n++;
      $up($n - 1, e);
      return true;
    }
    public E peek() { return $n == 0 ? null : (E) $q[0]; }
    public E poll() {
      if ($n == 0) return null;
      $mod++;
      E r = (E) $q[0];
      Object x = $q[--$n];
      $q[$n] = null;
      if ($n > 0) $down(0, x);
      return r;
    }
    int $idx(Object o) { if (o != null) for (int i = 0; i < $n; i++) if (o.equals($q[i])) return i; return -1; }
    Object $removeAt(int i) {
      $mod++;
      int s = --$n;
      if (s == i) $q[i] = null;
      else {
        Object moved = $q[s];
        $q[s] = null;
        $down(i, moved);
        if ($q[i] == moved) { $up(i, moved); if ($q[i] != moved) return moved; }
      }
      return null;
    }
    public boolean remove(Object o) { int i = $idx(o); if (i < 0) return false; $removeAt(i); return true; }
    public boolean contains(Object o) { return $idx(o) >= 0; }
    public int size() { return $n; }
    public void clear() { $mod++; $q = new Object[11]; $n = 0; }
    public Object[] toArray() { return Arrays.copyOf($q, $n); }
    public Comparator<? super E> comparator() { return (Comparator<? super E>) (Comparator) $c; }
    public Iterator<E> iterator() { return new $It<E>(this); }
    static class $It<E> implements Iterator<E> {
      final PriorityQueue<E> q;
      int i;
      int last = -1;
      int mod;
      ArrayDeque<Object> forget;
      Object lastObj;
      $It(PriorityQueue<E> q) { this.q = q; mod = q.$mod; }
      public boolean hasNext() { return i < q.$n || (forget != null && !forget.isEmpty()); }
      public E next() {
        if (mod != q.$mod) throw new ConcurrentModificationException();
        if (i < q.$n) return (E) q.$q[last = i++];
        if (forget != null) { last = -1; lastObj = forget.poll(); if (lastObj != null) return (E) lastObj; }
        throw new NoSuchElementException();
      }
      public void remove() {
        if (mod != q.$mod) throw new ConcurrentModificationException();
        if (last >= 0) {
          Object m = q.$removeAt(last);
          last = -1;
          if (m == null) i--;
          else { if (forget == null) forget = new ArrayDeque<>(); forget.add(m); }
        } else if (lastObj != null) { q.remove(lastObj); lastObj = null; }
        else throw new IllegalStateException();
        mod = q.$mod;
      }
    }
  }`,
  "java.util.Set": r`public interface Set<E> extends Collection<E> {
    static <E> Set<E> of() { return $ImmSet.$set(new Object[0], true); }
    static <E> Set<E> of(E e1) { return $ImmSet.$set(new Object[] {e1}, true); }
    static <E> Set<E> of(E e1, E e2) { return $ImmSet.$set(new Object[] {e1, e2}, true); }
    static <E> Set<E> of(E e1, E e2, E e3) { return $ImmSet.$set(new Object[] {e1, e2, e3}, true); }
    static <E> Set<E> of(E e1, E e2, E e3, E e4) { return $ImmSet.$set(new Object[] {e1, e2, e3, e4}, true); }
    static <E> Set<E> of(E e1, E e2, E e3, E e4, E e5) { return $ImmSet.$set(new Object[] {e1, e2, e3, e4, e5}, true); }
    static <E> Set<E> of(E e1, E e2, E e3, E e4, E e5, E e6) { return $ImmSet.$set(new Object[] {e1, e2, e3, e4, e5, e6}, true); }
    static <E> Set<E> of(E e1, E e2, E e3, E e4, E e5, E e6, E e7) { return $ImmSet.$set(new Object[] {e1, e2, e3, e4, e5, e6, e7}, true); }
    static <E> Set<E> of(E e1, E e2, E e3, E e4, E e5, E e6, E e7, E e8) { return $ImmSet.$set(new Object[] {e1, e2, e3, e4, e5, e6, e7, e8}, true); }
    static <E> Set<E> of(E e1, E e2, E e3, E e4, E e5, E e6, E e7, E e8, E e9) { return $ImmSet.$set(new Object[] {e1, e2, e3, e4, e5, e6, e7, e8, e9}, true); }
    static <E> Set<E> of(E e1, E e2, E e3, E e4, E e5, E e6, E e7, E e8, E e9, E e10) { return $ImmSet.$set(new Object[] {e1, e2, e3, e4, e5, e6, e7, e8, e9, e10}, true); }
    static <E> Set<E> of(E... elements) { return $ImmSet.$set(elements, true); }
    static <E> Set<E> copyOf(Collection<? extends E> coll) { return coll instanceof $ImmSet ? (Set<E>) coll : $ImmSet.$set(coll.toArray(), false); }
  }`,
  "java.util.AbstractSet": r`public abstract class AbstractSet<E> extends AbstractCollection<E> implements Set<E> {
    protected AbstractSet() { }
    public boolean equals(Object o) {
      if (o == this) return true;
      if (!(o instanceof Set<?> c) || c.size() != size()) return false;
      return containsAll(c);
    }
    public int hashCode() { int h = 0; for (E e : this) if (e != null) h += e.hashCode(); return h; }
    public boolean removeAll(Collection<?> c) {
      Objects.requireNonNull(c);
      boolean m = false;
      if (size() > c.size()) { for (Object e : c) m |= remove(e); }
      else for (Iterator<?> i = iterator(); i.hasNext(); ) if (c.contains(i.next())) { i.remove(); m = true; }
      return m;
    }
  }`,
  "java.util.$ImmSet": r`final class $ImmSet<E> extends AbstractSet<E> {
    final Set<E> s;
    $ImmSet(Set<E> s) { this.s = s; }
    static <E> Set<E> $set(Object[] a, boolean strict) {
      Set<Object> s = new LinkedHashSet<>();
      for (Object o : a) if (!s.add(Objects.requireNonNull(o)) && strict) throw new IllegalArgumentException("duplicate element: " + o);
      return new $ImmSet<E>((Set<E>) (Set) s);
    }
    public int size() { return s.size(); }
    public boolean contains(Object o) { return s.contains(Objects.requireNonNull(o)); }
    public Iterator<E> iterator() {
      Iterator<E> it = s.iterator();
      return new Iterator<E>() {
        public boolean hasNext() { return it.hasNext(); }
        public E next() { return it.next(); }
        public void remove() { throw new UnsupportedOperationException(); }
      };
    }
    public boolean add(E e) { throw new UnsupportedOperationException(); }
    public boolean addAll(Collection<? extends E> c) { throw new UnsupportedOperationException(); }
    public void clear() { throw new UnsupportedOperationException(); }
    public boolean remove(Object o) { throw new UnsupportedOperationException(); }
    public boolean removeAll(Collection<?> c) { throw new UnsupportedOperationException(); }
    public boolean removeIf(Predicate<? super E> f) { throw new UnsupportedOperationException(); }
    public boolean retainAll(Collection<?> c) { throw new UnsupportedOperationException(); }
  }`,
  "java.util.HashSet": r`public class HashSet<E> extends AbstractSet<E> implements Set<E>, Cloneable, java.io.Serializable {
    HashMap<E, Object> $m;
    public HashSet() { $m = new HashMap<>(); }
    public HashSet(Collection<? extends E> c) { $m = new HashMap<>(Math.max((int) (c.size() / .75f) + 1, 16)); addAll(c); }
    public HashSet(int initialCapacity) { $m = new HashMap<>(initialCapacity); }
    public HashSet(int initialCapacity, float loadFactor) { $m = new HashMap<>(initialCapacity, loadFactor); }
    HashSet(HashMap<E, Object> m) { $m = m; }
    public Iterator<E> iterator() { return $m.keySet().iterator(); }
    public int size() { return $m.size(); }
    public boolean isEmpty() { return $m.isEmpty(); }
    public boolean contains(Object o) { return $m.containsKey(o); }
    public boolean add(E e) { return $m.put(e, true) == null; }
    public boolean remove(Object o) { return $m.remove(o) != null; }
    public void clear() { $m.clear(); }
    public Object clone() { return new HashSet<E>(this); }
  }`,
  "java.util.SequencedSet": r`public interface SequencedSet<E> extends Set<E>, SequencedCollection<E> { SequencedSet<E> reversed(); }`,
  "java.util.LinkedHashSet": r`public class LinkedHashSet<E> extends HashSet<E> implements SequencedSet<E> {
    public LinkedHashSet() { super(new LinkedHashMap<>()); }
    public LinkedHashSet(int initialCapacity) { super(new LinkedHashMap<>(initialCapacity)); }
    public LinkedHashSet(int initialCapacity, float loadFactor) { super(new LinkedHashMap<>(initialCapacity, loadFactor)); }
    public LinkedHashSet(Collection<? extends E> c) { super(new LinkedHashMap<>()); addAll(c); }
    LinkedHashMap<E, Object> $l() { return (LinkedHashMap<E, Object>) $m; }
    public void addFirst(E e) { $l().putFirst(e, true); }
    public void addLast(E e) { $l().putLast(e, true); }
    public E getFirst() { return iterator().next(); }
    public E getLast() { if (isEmpty()) throw new NoSuchElementException(); return $l().lastEntry().getKey(); }
    public E removeFirst() { E e = getFirst(); remove(e); return e; }
    public E removeLast() { E e = getLast(); remove(e); return e; }
    public SequencedSet<E> reversed() { List<E> l = new ArrayList<>(this); Collections.reverse(l); return new LinkedHashSet<E>(l); }
  }`,
  "java.util.Map": r`public interface Map<K, V> {
    int size();
    boolean isEmpty();
    boolean containsKey(Object key);
    boolean containsValue(Object value);
    V get(Object key);
    V put(K key, V value);
    V remove(Object key);
    void putAll(Map<? extends K, ? extends V> m);
    void clear();
    Set<K> keySet();
    Collection<V> values();
    Set<Map.Entry<K, V>> entrySet();
    boolean equals(Object o);
    int hashCode();
    interface Entry<K, V> {
      K getKey();
      V getValue();
      V setValue(V value);
      boolean equals(Object o);
      int hashCode();
      static <K extends Comparable<? super K>, V> Comparator<Map.Entry<K, V>> comparingByKey() { return (a, b) -> a.getKey().compareTo(b.getKey()); }
      static <K, V extends Comparable<? super V>> Comparator<Map.Entry<K, V>> comparingByValue() { return (a, b) -> a.getValue().compareTo(b.getValue()); }
      static <K, V> Comparator<Map.Entry<K, V>> comparingByKey(Comparator<? super K> cmp) { Objects.requireNonNull(cmp); return (a, b) -> cmp.compare(a.getKey(), b.getKey()); }
      static <K, V> Comparator<Map.Entry<K, V>> comparingByValue(Comparator<? super V> cmp) { Objects.requireNonNull(cmp); return (a, b) -> cmp.compare(a.getValue(), b.getValue()); }
      static <K, V> Map.Entry<K, V> copyOf(Map.Entry<? extends K, ? extends V> e) { return Map.entry(e.getKey(), e.getValue()); }
    }
    default V getOrDefault(Object key, V defaultValue) { V v = get(key); return (v != null || containsKey(key)) ? v : defaultValue; }
    default void forEach(BiConsumer<? super K, ? super V> action) {
      Objects.requireNonNull(action);
      for (Map.Entry<K, V> e : entrySet()) action.accept(e.getKey(), e.getValue());
    }
    default void replaceAll(BiFunction<? super K, ? super V, ? extends V> function) {
      Objects.requireNonNull(function);
      for (Map.Entry<K, V> e : entrySet()) e.setValue(function.apply(e.getKey(), e.getValue()));
    }
    default V putIfAbsent(K key, V value) { V v = get(key); if (v == null) v = put(key, value); return v; }
    default boolean remove(Object key, Object value) {
      Object cur = get(key);
      if (!Objects.equals(cur, value) || (cur == null && !containsKey(key))) return false;
      remove(key);
      return true;
    }
    default boolean replace(K key, V oldValue, V newValue) {
      Object cur = get(key);
      if (!Objects.equals(cur, oldValue) || (cur == null && !containsKey(key))) return false;
      put(key, newValue);
      return true;
    }
    default V replace(K key, V value) { V cur = get(key); if (cur != null || containsKey(key)) cur = put(key, value); return cur; }
    default V computeIfAbsent(K key, Function<? super K, ? extends V> mappingFunction) {
      Objects.requireNonNull(mappingFunction);
      V v = get(key);
      if (v == null) { V nv = mappingFunction.apply(key); if (nv != null) { put(key, nv); return nv; } }
      return v;
    }
    default V computeIfPresent(K key, BiFunction<? super K, ? super V, ? extends V> remappingFunction) {
      Objects.requireNonNull(remappingFunction);
      V old = get(key);
      if (old == null) return null;
      V nv = remappingFunction.apply(key, old);
      if (nv != null) { put(key, nv); return nv; }
      remove(key);
      return null;
    }
    default V compute(K key, BiFunction<? super K, ? super V, ? extends V> remappingFunction) {
      Objects.requireNonNull(remappingFunction);
      V old = get(key);
      V nv = remappingFunction.apply(key, old);
      if (nv == null) { if (old != null || containsKey(key)) remove(key); return null; }
      put(key, nv);
      return nv;
    }
    default V merge(K key, V value, BiFunction<? super V, ? super V, ? extends V> remappingFunction) {
      Objects.requireNonNull(remappingFunction);
      Objects.requireNonNull(value);
      V old = get(key);
      V nv = (old == null) ? value : remappingFunction.apply(old, value);
      if (nv == null) remove(key); else put(key, nv);
      return nv;
    }
    static <K, V> Map<K, V> of() { return $ImmMap.$map(); }
    ${Array.from({ length: 10 }, (_, i) => {
      const n = Array.from({ length: i + 1 }, (_, j) => j + 1);
      return `static <K, V> Map<K, V> of(${n.map((x) => `K k${x}, V v${x}`).join(", ")}) { return $ImmMap.$map(${n.map((x) => `k${x}, v${x}`).join(", ")}); }`;
    }).join("\n    ")}
    static <K, V> Map<K, V> ofEntries(Entry<? extends K, ? extends V>... entries) {
      Object[] a = new Object[entries.length * 2];
      int i = 0;
      for (Entry<? extends K, ? extends V> e : entries) { a[i++] = e.getKey(); a[i++] = e.getValue(); }
      return $ImmMap.$map(a);
    }
    static <K, V> Entry<K, V> entry(K k, V v) { return new $KV<K, V>(k, v); }
    static <K, V> Map<K, V> copyOf(Map<? extends K, ? extends V> map) {
      if (map instanceof $ImmMap) return (Map<K, V>) map;
      Object[] a = new Object[map.size() * 2];
      int i = 0;
      for (Entry<? extends K, ? extends V> e : map.entrySet()) { a[i++] = e.getKey(); a[i++] = e.getValue(); }
      return $ImmMap.$map(a);
    }
  }`,
  "java.util.$KV": r`final class $KV<K, V> implements Map.Entry<K, V> {
    final K k;
    final V v;
    $KV(K k, V v) { this.k = Objects.requireNonNull(k); this.v = Objects.requireNonNull(v); }
    public K getKey() { return k; }
    public V getValue() { return v; }
    public V setValue(V value) { throw new UnsupportedOperationException("not supported"); }
    public boolean equals(Object o) { return o instanceof Map.Entry<?, ?> e && k.equals(e.getKey()) && v.equals(e.getValue()); }
    public int hashCode() { return k.hashCode() ^ v.hashCode(); }
    public String toString() { return k + "=" + v; }
  }`,
  "java.util.AbstractMap": r`public abstract class AbstractMap<K, V> implements Map<K, V> {
    protected AbstractMap() { }
    public int size() { return entrySet().size(); }
    public boolean isEmpty() { return size() == 0; }
    public boolean containsValue(Object value) { for (Entry<K, V> e : entrySet()) if (Objects.equals(value, e.getValue())) return true; return false; }
    public boolean containsKey(Object key) { for (Entry<K, V> e : entrySet()) if (Objects.equals(key, e.getKey())) return true; return false; }
    public V get(Object key) { for (Entry<K, V> e : entrySet()) if (Objects.equals(key, e.getKey())) return e.getValue(); return null; }
    public V put(K key, V value) { throw new UnsupportedOperationException(); }
    public V remove(Object key) {
      Iterator<Entry<K, V>> i = entrySet().iterator();
      while (i.hasNext()) { Entry<K, V> e = i.next(); if (Objects.equals(key, e.getKey())) { V v = e.getValue(); i.remove(); return v; } }
      return null;
    }
    public void putAll(Map<? extends K, ? extends V> m) { for (Map.Entry<? extends K, ? extends V> e : m.entrySet()) put(e.getKey(), e.getValue()); }
    public void clear() { entrySet().clear(); }
    public Set<K> keySet() { return new $Keys<K, V>(this); }
    public Collection<V> values() { return new $Vals<K, V>(this); }
    public abstract Set<Entry<K, V>> entrySet();
    static class $Keys<K, V> extends AbstractSet<K> {
      final AbstractMap<K, V> m;
      $Keys(AbstractMap<K, V> m) { this.m = m; }
      public int size() { return m.size(); }
      public boolean contains(Object o) { return m.containsKey(o); }
      public boolean remove(Object o) { if (!m.containsKey(o)) return false; m.remove(o); return true; }
      public void clear() { m.clear(); }
      public Iterator<K> iterator() {
        Iterator<Entry<K, V>> i = m.entrySet().iterator();
        return new Iterator<K>() {
          public boolean hasNext() { return i.hasNext(); }
          public K next() { return i.next().getKey(); }
          public void remove() { i.remove(); }
        };
      }
    }
    static class $Vals<K, V> extends AbstractCollection<V> {
      final AbstractMap<K, V> m;
      $Vals(AbstractMap<K, V> m) { this.m = m; }
      public int size() { return m.size(); }
      public boolean contains(Object o) { return m.containsValue(o); }
      public void clear() { m.clear(); }
      public Iterator<V> iterator() {
        Iterator<Entry<K, V>> i = m.entrySet().iterator();
        return new Iterator<V>() {
          public boolean hasNext() { return i.hasNext(); }
          public V next() { return i.next().getValue(); }
          public void remove() { i.remove(); }
        };
      }
    }
    public boolean equals(Object o) {
      if (o == this) return true;
      if (!(o instanceof Map<?, ?> m) || m.size() != size()) return false;
      for (Entry<K, V> e : entrySet()) {
        K key = e.getKey();
        V value = e.getValue();
        if (value == null) { if (!(m.get(key) == null && m.containsKey(key))) return false; }
        else if (!value.equals(m.get(key))) return false;
      }
      return true;
    }
    public int hashCode() { int h = 0; for (Entry<K, V> e : entrySet()) h += e.hashCode(); return h; }
    public String toString() {
      Iterator<Entry<K, V>> i = entrySet().iterator();
      if (!i.hasNext()) return "{}";
      StringBuilder sb = new StringBuilder("{");
      for (;;) {
        Entry<K, V> e = i.next();
        K key = e.getKey();
        V value = e.getValue();
        sb.append(key == this ? "(this Map)" : String.valueOf((Object) key)).append("=").append(value == this ? "(this Map)" : String.valueOf((Object) value));
        if (!i.hasNext()) return sb.append("}").toString();
        sb.append(", ");
      }
    }
    public static class SimpleEntry<K, V> implements Entry<K, V>, java.io.Serializable {
      private final K key;
      private V value;
      public SimpleEntry(K key, V value) { this.key = key; this.value = value; }
      public SimpleEntry(Entry<? extends K, ? extends V> entry) { this.key = entry.getKey(); this.value = entry.getValue(); }
      public K getKey() { return key; }
      public V getValue() { return value; }
      public V setValue(V value) { V old = this.value; this.value = value; return old; }
      public boolean equals(Object o) { return o instanceof Map.Entry<?, ?> e && Objects.equals(key, e.getKey()) && Objects.equals(value, e.getValue()); }
      public int hashCode() { return (key == null ? 0 : key.hashCode()) ^ (value == null ? 0 : value.hashCode()); }
      public String toString() { return key + "=" + value; }
    }
    public static class SimpleImmutableEntry<K, V> implements Entry<K, V>, java.io.Serializable {
      private final K key;
      private final V value;
      public SimpleImmutableEntry(K key, V value) { this.key = key; this.value = value; }
      public SimpleImmutableEntry(Entry<? extends K, ? extends V> entry) { this.key = entry.getKey(); this.value = entry.getValue(); }
      public K getKey() { return key; }
      public V getValue() { return value; }
      public V setValue(V value) { throw new UnsupportedOperationException(); }
      public boolean equals(Object o) { return o instanceof Map.Entry<?, ?> e && Objects.equals(key, e.getKey()) && Objects.equals(value, e.getValue()); }
      public int hashCode() { return (key == null ? 0 : key.hashCode()) ^ (value == null ? 0 : value.hashCode()); }
      public String toString() { return key + "=" + value; }
    }
  }`,
  "java.util.$ImmMap": r`final class $ImmMap<K, V> extends AbstractMap<K, V> {
    final Map<K, V> m;
    $ImmMap(Map<K, V> m) { this.m = m; }
    static <K, V> Map<K, V> $map(Object... a) {
      Map<Object, Object> m = new LinkedHashMap<>();
      for (int i = 0; i < a.length; i += 2)
        if (m.put(Objects.requireNonNull(a[i]), Objects.requireNonNull(a[i + 1])) != null) throw new IllegalArgumentException("duplicate key: " + a[i]);
      return new $ImmMap<K, V>((Map<K, V>) (Map) m);
    }
    public int size() { return m.size(); }
    public V get(Object k) { return m.get(Objects.requireNonNull(k)); }
    public boolean containsKey(Object k) { return m.containsKey(Objects.requireNonNull(k)); }
    public boolean containsValue(Object v) { return m.containsValue(Objects.requireNonNull(v)); }
    public Set<Entry<K, V>> entrySet() { return new $ES<K, V>(m); }
    static class $ES<K, V> extends AbstractSet<Entry<K, V>> {
      final Map<K, V> m;
      $ES(Map<K, V> m) { this.m = m; }
      public int size() { return m.size(); }
      public boolean contains(Object o) { return m.entrySet().contains(o); }
      public boolean add(Entry<K, V> e) { throw new UnsupportedOperationException(); }
      public boolean remove(Object o) { throw new UnsupportedOperationException(); }
      public void clear() { throw new UnsupportedOperationException(); }
      public Iterator<Entry<K, V>> iterator() {
        Iterator<Entry<K, V>> i = m.entrySet().iterator();
        return new Iterator<Entry<K, V>>() {
          public boolean hasNext() { return i.hasNext(); }
          public Entry<K, V> next() { Entry<K, V> e = i.next(); return new $RO<K, V>(e); }
          public void remove() { throw new UnsupportedOperationException(); }
        };
      }
    }
    static class $RO<K, V> implements Entry<K, V> {
      final Entry<K, V> e;
      $RO(Entry<K, V> e) { this.e = e; }
      public K getKey() { return e.getKey(); }
      public V getValue() { return e.getValue(); }
      public V setValue(V v) { throw new UnsupportedOperationException(); }
      public boolean equals(Object o) { return e.equals(o); }
      public int hashCode() { return e.hashCode(); }
      public String toString() { return e.toString(); }
    }
    static UnsupportedOperationException no() { return new UnsupportedOperationException(); }
    public void clear() { throw no(); }
    public V compute(K key, BiFunction<? super K, ? super V, ? extends V> f) { throw no(); }
    public V computeIfAbsent(K key, Function<? super K, ? extends V> f) { throw no(); }
    public V computeIfPresent(K key, BiFunction<? super K, ? super V, ? extends V> f) { throw no(); }
    public V merge(K key, V value, BiFunction<? super V, ? super V, ? extends V> f) { throw no(); }
    public V put(K key, V value) { throw no(); }
    public void putAll(Map<? extends K, ? extends V> m) { throw no(); }
    public V putIfAbsent(K key, V value) { throw no(); }
    public V remove(Object key) { throw no(); }
    public boolean remove(Object key, Object value) { throw no(); }
    public V replace(K key, V value) { throw no(); }
    public boolean replace(K key, V oldValue, V newValue) { throw no(); }
    public void replaceAll(BiFunction<? super K, ? super V, ? extends V> f) { throw no(); }
  }`,
  "java.util.HashMap": r`public class HashMap<K, V> extends AbstractMap<K, V> implements Map<K, V>, Cloneable, java.io.Serializable {
    static class $E<K, V> implements Map.Entry<K, V> {
      final int h;
      final K k;
      V v;
      $E<K, V> next;
      $E<K, V> a;
      $E<K, V> b;
      $E(int h, K k, V v) { this.h = h; this.k = k; this.v = v; }
      public K getKey() { return k; }
      public V getValue() { return v; }
      public V setValue(V x) { V o = v; v = x; return o; }
      public boolean equals(Object o) { return o == this || o instanceof Map.Entry<?, ?> e && Objects.equals(k, e.getKey()) && Objects.equals(v, e.getValue()); }
      public int hashCode() { return Objects.hashCode(k) ^ Objects.hashCode(v); }
      public String toString() { return k + "=" + v; }
    }
    $E<K, V>[] $t;
    int $n;
    int $mod;
    int $cap;
    float $lf = 0.75f;
    public HashMap() { }
    public HashMap(int initialCapacity) { this(initialCapacity, 0.75f); }
    public HashMap(int initialCapacity, float loadFactor) {
      if (initialCapacity < 0) throw new IllegalArgumentException("Illegal initial capacity: " + initialCapacity);
      if (loadFactor <= 0 || Float.isNaN(loadFactor)) throw new IllegalArgumentException("Illegal load factor: " + loadFactor);
      int c = 1;
      while (c < initialCapacity) c <<= 1;
      $cap = c;
      $lf = loadFactor;
    }
    public HashMap(Map<? extends K, ? extends V> m) { $room(m.size()); putAll(m); }
    void $room(int s) {
      if ($t != null || s == 0) return;
      float ft = ((float) s / $lf) + 1.0F;
      int c = 1;
      while (c < (int) ft) c <<= 1;
      if (c > $cap * $lf) $cap = c;
    }
    public static <K, V> HashMap<K, V> newHashMap(int numMappings) { return new HashMap<>((int) Math.ceil(numMappings / 0.75)); }
    static int $hash(Object k) { if (k == null) return 0; int h = k.hashCode(); return h ^ (h >>> 16); }
    $E<K, V> $find(Object k) {
      if ($t == null) return null;
      int h = $hash(k);
      $E<K, V> e = $t[h & ($t.length - 1)];
      while (e != null) {
        if (e.h == h) { Object x = e.k; if (x == k || (k != null && k.equals(x))) return e; }
        e = e.next;
      }
      return null;
    }
    void $resize() {
      $E<K, V>[] old = $t;
      if (old == null) { $t = ($E<K, V>[]) new $E[$cap > 0 ? $cap : 16]; return; }
      int n = old.length;
      $E<K, V>[] t = ($E<K, V>[]) new $E[n * 2];
      for (int i = 0; i < n; i++) {
        $E<K, V> lh = null, lt = null, hh = null, ht = null;
        for ($E<K, V> e = old[i]; e != null; e = e.next) {
          if ((e.h & n) == 0) { if (lt == null) lh = e; else lt.next = e; lt = e; }
          else { if (ht == null) hh = e; else ht.next = e; ht = e; }
        }
        if (lt != null) { lt.next = null; t[i] = lh; }
        if (ht != null) { ht.next = null; t[i + n] = hh; }
      }
      $t = t;
    }
    void $linked($E<K, V> e) { }
    void $gone($E<K, V> e) { }
    void $used($E<K, V> e) { }
    void $evict() { }
    void $insert(int h, K k, V v) {
      if ($t == null) $resize();
      $E<K, V> e = new $E<K, V>(h, k, v);
      int i = h & ($t.length - 1);
      if ($t[i] == null) $t[i] = e;
      else {
        $E<K, V> p = $t[i];
        int bin = 1;
        while (p.next != null) { p = p.next; bin++; }
        p.next = e;
        if (bin >= 8 && $t.length < 64) $resize();
      }
      $linked(e);
      $mod++;
      if (++$n > (int) ($t.length * $lf)) $resize();
    }
    public int size() { return $n; }
    public boolean isEmpty() { return $n == 0; }
    public V get(Object key) { $E<K, V> e = $find(key); if (e == null) return null; $used(e); return e.v; }
    public boolean containsKey(Object key) { return $find(key) != null; }
    public V put(K key, V value) {
      $E<K, V> e = $find(key);
      if (e != null) { V o = e.v; e.v = value; $used(e); return o; }
      $insert($hash(key), key, value);
      $evict();
      return null;
    }
    public void putAll(Map<? extends K, ? extends V> m) { $room(m.size()); for (Map.Entry<? extends K, ? extends V> e : m.entrySet()) put(e.getKey(), e.getValue()); }
    void $del($E<K, V> x) {
      int i = x.h & ($t.length - 1);
      $E<K, V> e = $t[i];
      if (e == x) $t[i] = x.next;
      else { while (e.next != x) e = e.next; e.next = x.next; }
      $n--;
      $mod++;
      $gone(x);
    }
    public V remove(Object key) { $E<K, V> e = $find(key); if (e == null) return null; $del(e); return e.v; }
    public void clear() { $mod++; if ($t != null) $t = ($E<K, V>[]) new $E[$t.length]; $n = 0; }
    public boolean containsValue(Object value) { for (Iterator<$E<K, V>> i = $nodes(); i.hasNext(); ) if (Objects.equals(value, i.next().v)) return true; return false; }
    Iterator<$E<K, V>> $nodes() { return new $It<K, V>(this); }
    static class $It<K, V> implements Iterator<$E<K, V>> {
      final HashMap<K, V> m;
      $E<K, V> next;
      $E<K, V> cur;
      int i;
      int mod;
      $It(HashMap<K, V> m) { this.m = m; mod = m.$mod; if (m.$t != null && m.$n > 0) skip(); }
      void skip() { while (next == null && i < m.$t.length) next = m.$t[i++]; }
      public boolean hasNext() { return next != null; }
      public $E<K, V> next() {
        if (m.$mod != mod) throw new ConcurrentModificationException();
        $E<K, V> e = next;
        if (e == null) throw new NoSuchElementException();
        cur = e;
        next = e.next;
        if (next == null) skip();
        return e;
      }
      public void remove() {
        if (cur == null) throw new IllegalStateException();
        if (m.$mod != mod) throw new ConcurrentModificationException();
        m.remove(cur.k);
        cur = null;
        mod = m.$mod;
      }
    }
    static class $View<T, K, V> implements Iterator<T> {
      final Iterator<$E<K, V>> i;
      final int what;
      $View(Iterator<$E<K, V>> i, int what) { this.i = i; this.what = what; }
      public boolean hasNext() { return i.hasNext(); }
      public T next() { $E<K, V> e = i.next(); return (T) (what == 0 ? e.k : what == 1 ? e.v : e); }
      public void remove() { i.remove(); }
    }
    static class $KS<K, V> extends AbstractSet<K> implements SequencedSet<K> {
      final HashMap<K, V> m;
      $KS(HashMap<K, V> m) { this.m = m; }
      public int size() { return m.$n; }
      public boolean contains(Object o) { return m.containsKey(o); }
      public boolean remove(Object o) { $E<K, V> e = m.$find(o); if (e == null) return false; m.$del(e); return true; }
      public void clear() { m.clear(); }
      public Iterator<K> iterator() { return new $View<K, K, V>(m.$nodes(), 0); }
      public SequencedSet<K> reversed() { return new LinkedHashSet<K>(this).reversed(); }
    }
    static class $VS<K, V> extends AbstractCollection<V> implements SequencedCollection<V> {
      final HashMap<K, V> m;
      $VS(HashMap<K, V> m) { this.m = m; }
      public int size() { return m.$n; }
      public boolean contains(Object o) { return m.containsValue(o); }
      public void clear() { m.clear(); }
      public Iterator<V> iterator() { return new $View<V, K, V>(m.$nodes(), 1); }
      public SequencedCollection<V> reversed() { return new ArrayList<V>(this).reversed(); }
    }
    static class $ES<K, V> extends AbstractSet<Map.Entry<K, V>> implements SequencedSet<Map.Entry<K, V>> {
      final HashMap<K, V> m;
      $ES(HashMap<K, V> m) { this.m = m; }
      public int size() { return m.$n; }
      public boolean contains(Object o) { if (!(o instanceof Map.Entry<?, ?> e)) return false; $E<K, V> x = m.$find(e.getKey()); return x != null && x.equals(e); }
      public boolean remove(Object o) { if (!contains(o)) return false; m.remove(((Map.Entry<?, ?>) o).getKey()); return true; }
      public void clear() { m.clear(); }
      public Iterator<Map.Entry<K, V>> iterator() { return new $View<Map.Entry<K, V>, K, V>(m.$nodes(), 2); }
      public SequencedSet<Map.Entry<K, V>> reversed() { return new LinkedHashSet<Map.Entry<K, V>>(this).reversed(); }
    }
    public Set<K> keySet() { return new $KS<K, V>(this); }
    public Collection<V> values() { return new $VS<K, V>(this); }
    public Set<Map.Entry<K, V>> entrySet() { return new $ES<K, V>(this); }
    public V getOrDefault(Object key, V defaultValue) { $E<K, V> e = $find(key); if (e == null) return defaultValue; $used(e); return e.v; }
    public V putIfAbsent(K key, V value) {
      $E<K, V> e = $find(key);
      if (e != null) { V o = e.v; if (o == null) e.v = value; $used(e); return o; }
      $insert($hash(key), key, value);
      $evict();
      return null;
    }
    public boolean remove(Object key, Object value) { $E<K, V> e = $find(key); if (e == null || !Objects.equals(e.v, value)) return false; $del(e); return true; }
    public boolean replace(K key, V oldValue, V newValue) { $E<K, V> e = $find(key); if (e == null || !Objects.equals(e.v, oldValue)) return false; e.v = newValue; $used(e); return true; }
    public V replace(K key, V value) { $E<K, V> e = $find(key); if (e == null) return null; V o = e.v; e.v = value; $used(e); return o; }
    void $chk(int mod) { if (mod != $mod) throw new ConcurrentModificationException(); }
    public V computeIfAbsent(K key, Function<? super K, ? extends V> mappingFunction) {
      if (mappingFunction == null) throw new NullPointerException();
      $E<K, V> e = $find(key);
      if (e != null && e.v != null) { $used(e); return e.v; }
      int mod = $mod;
      V v = mappingFunction.apply(key);
      $chk(mod);
      if (v == null) return null;
      if (e != null) { e.v = v; $used(e); return v; }
      $insert($hash(key), key, v);
      $evict();
      return v;
    }
    public V computeIfPresent(K key, BiFunction<? super K, ? super V, ? extends V> remappingFunction) {
      if (remappingFunction == null) throw new NullPointerException();
      $E<K, V> e = $find(key);
      if (e == null || e.v == null) return null;
      int mod = $mod;
      V v = remappingFunction.apply(key, e.v);
      $chk(mod);
      if (v == null) $del(e); else { e.v = v; $used(e); }
      return v;
    }
    public V compute(K key, BiFunction<? super K, ? super V, ? extends V> remappingFunction) {
      if (remappingFunction == null) throw new NullPointerException();
      $E<K, V> e = $find(key);
      int mod = $mod;
      V v = remappingFunction.apply(key, e == null ? null : e.v);
      $chk(mod);
      if (e != null) { if (v == null) $del(e); else { e.v = v; $used(e); } }
      else if (v != null) { $insert($hash(key), key, v); $evict(); }
      return v;
    }
    public V merge(K key, V value, BiFunction<? super V, ? super V, ? extends V> remappingFunction) {
      if (value == null || remappingFunction == null) throw new NullPointerException();
      $E<K, V> e = $find(key);
      if (e == null) { $insert($hash(key), key, value); $evict(); return value; }
      V v = value;
      if (e.v != null) { int mod = $mod; v = remappingFunction.apply(e.v, value); $chk(mod); }
      if (v == null) $del(e); else { e.v = v; $used(e); }
      return v;
    }
    public void forEach(BiConsumer<? super K, ? super V> action) {
      if (action == null) throw new NullPointerException();
      if ($n == 0) return;
      int mod = $mod;
      if ($ordered()) { for (Iterator<$E<K, V>> i = $nodes(); i.hasNext(); ) { $E<K, V> e = i.next(); action.accept(e.k, e.v); if (mod != $mod) break; } }
      else for ($E<K, V> x : $t) for ($E<K, V> e = x; e != null; e = e.next) action.accept(e.k, e.v);
      $chk(mod);
    }
    boolean $ordered() { return false; }
    public void replaceAll(BiFunction<? super K, ? super V, ? extends V> function) {
      if (function == null) throw new NullPointerException();
      for (Iterator<$E<K, V>> i = $nodes(); i.hasNext(); ) { $E<K, V> e = i.next(); e.v = function.apply(e.k, e.v); }
    }
    public Object clone() { return new HashMap<K, V>(this); }
  }`,
  "java.util.SequencedMap": r`public interface SequencedMap<K, V> extends Map<K, V> {
    SequencedMap<K, V> reversed();
    default Map.Entry<K, V> firstEntry() { Iterator<Map.Entry<K, V>> i = entrySet().iterator(); return i.hasNext() ? new AbstractMap.SimpleImmutableEntry<K, V>($copy(i.next())) : null; }
    default Map.Entry<K, V> lastEntry() { return reversed().firstEntry(); }
    private static <K, V> AbstractMap.SimpleImmutableEntry<K, V> $copy(Map.Entry<K, V> e) { return new AbstractMap.SimpleImmutableEntry<K, V>(e.getKey(), e.getValue()); }
    default Map.Entry<K, V> pollFirstEntry() { Map.Entry<K, V> e = firstEntry(); if (e != null) remove(e.getKey()); return e; }
    default Map.Entry<K, V> pollLastEntry() { Map.Entry<K, V> e = lastEntry(); if (e != null) remove(e.getKey()); return e; }
    default V putFirst(K k, V v) { throw new UnsupportedOperationException(); }
    default V putLast(K k, V v) { throw new UnsupportedOperationException(); }
  }`,
  "java.util.LinkedHashMap": r`public class LinkedHashMap<K, V> extends HashMap<K, V> implements SequencedMap<K, V> {
    $E<K, V> $h;
    $E<K, V> $l;
    final boolean $acc;
    boolean $front;
    public LinkedHashMap() { $acc = false; }
    public LinkedHashMap(int initialCapacity) { super(initialCapacity); $acc = false; }
    public LinkedHashMap(int initialCapacity, float loadFactor) { super(initialCapacity, loadFactor); $acc = false; }
    public LinkedHashMap(int initialCapacity, float loadFactor, boolean accessOrder) { super(initialCapacity, loadFactor); $acc = accessOrder; }
    public LinkedHashMap(Map<? extends K, ? extends V> m) { $acc = false; putAll(m); }
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) { return false; }
    void $linked($E<K, V> e) {
      if ($front) { e.a = null; e.b = $h; if ($h == null) $l = e; else $h.a = e; $h = e; return; }
      e.b = null; e.a = $l; if ($l == null) $h = e; else $l.b = e; $l = e;
    }
    void $gone($E<K, V> e) { if (e.a == null) $h = e.b; else e.a.b = e.b; if (e.b == null) $l = e.a; else e.b.a = e.a; }
    void $used($E<K, V> e) { if ($acc && $l != e) { $gone(e); $linked(e); $mod++; } }
    void $evict() { if ($h != null && removeEldestEntry($h)) remove($h.k); }
    public void clear() { super.clear(); $h = $l = null; }
    boolean $ordered() { return true; }
    Iterator<$E<K, V>> $nodes() { return new $LI<K, V>(this); }
    static class $LI<K, V> implements Iterator<$E<K, V>> {
      final LinkedHashMap<K, V> m;
      $E<K, V> next;
      $E<K, V> cur;
      int mod;
      $LI(LinkedHashMap<K, V> m) { this.m = m; next = m.$h; mod = m.$mod; }
      public boolean hasNext() { return next != null; }
      public $E<K, V> next() {
        if (m.$mod != mod) throw new ConcurrentModificationException();
        if (next == null) throw new NoSuchElementException();
        cur = next;
        next = next.b;
        return cur;
      }
      public void remove() {
        if (cur == null) throw new IllegalStateException();
        if (m.$mod != mod) throw new ConcurrentModificationException();
        m.$del(cur);
        cur = null;
        mod = m.$mod;
      }
    }
    public Map.Entry<K, V> firstEntry() { return $h == null ? null : new AbstractMap.SimpleImmutableEntry<K, V>($h.k, $h.v); }
    public Map.Entry<K, V> lastEntry() { return $l == null ? null : new AbstractMap.SimpleImmutableEntry<K, V>($l.k, $l.v); }
    private V $move(K k, V v, boolean first) {
      V old = remove(k);
      $front = first;
      $insert($hash(k), k, v);
      $front = false;
      return old;
    }
    public V putFirst(K k, V v) { return $move(k, v, true); }
    public V putLast(K k, V v) { return $move(k, v, false); }
    public SequencedMap<K, V> reversed() { LinkedHashMap<K, V> r = new LinkedHashMap<>(); for ($E<K, V> e = $l; e != null; e = e.a) r.put(e.k, e.v); return r; }
    public SequencedSet<K> sequencedKeySet() { return new $KS<K, V>(this); }
    public SequencedCollection<V> sequencedValues() { return new $VS<K, V>(this); }
    public SequencedSet<Map.Entry<K, V>> sequencedEntrySet() { return new $ES<K, V>(this); }
  }`,
  "java.util.SortedMap": r`public interface SortedMap<K, V> extends SequencedMap<K, V> {
    Comparator<? super K> comparator();
    SortedMap<K, V> subMap(K fromKey, K toKey);
    SortedMap<K, V> headMap(K toKey);
    SortedMap<K, V> tailMap(K fromKey);
    K firstKey();
    K lastKey();
    SortedMap<K, V> reversed();
  }`,
  "java.util.NavigableMap": r`public interface NavigableMap<K, V> extends SortedMap<K, V> {
    Map.Entry<K, V> lowerEntry(K key);
    K lowerKey(K key);
    Map.Entry<K, V> floorEntry(K key);
    K floorKey(K key);
    Map.Entry<K, V> ceilingEntry(K key);
    K ceilingKey(K key);
    Map.Entry<K, V> higherEntry(K key);
    K higherKey(K key);
    Map.Entry<K, V> firstEntry();
    Map.Entry<K, V> lastEntry();
    Map.Entry<K, V> pollFirstEntry();
    Map.Entry<K, V> pollLastEntry();
    NavigableMap<K, V> descendingMap();
    NavigableSet<K> navigableKeySet();
    NavigableSet<K> descendingKeySet();
    NavigableMap<K, V> subMap(K fromKey, boolean fromInclusive, K toKey, boolean toInclusive);
    NavigableMap<K, V> headMap(K toKey, boolean inclusive);
    NavigableMap<K, V> tailMap(K fromKey, boolean inclusive);
    default NavigableMap<K, V> reversed() { return descendingMap(); }
  }`,
  "java.util.TreeMap": r`public class TreeMap<K, V> extends AbstractMap<K, V> implements NavigableMap<K, V>, Cloneable, java.io.Serializable {
    static class $D { Object[] a = new Object[16]; int n; int mod; }
    static class $E<K, V> extends AbstractMap.SimpleEntry<K, V> { $E(K k, V v) { super(k, v); } }
    final $D $d;
    final Comparator<Object> $c;
    final Object $lo;
    final Object $hi;
    final int $lk;
    final int $hk;
    final boolean $rev;
    public TreeMap() { this((Comparator<? super K>) null); }
    public TreeMap(Comparator<? super K> comparator) { this(new $D(), (Comparator<Object>) comparator, null, 0, null, 0, false); }
    public TreeMap(Map<? extends K, ? extends V> m) {
      this(new $D(), m instanceof SortedMap<?, ?> s ? (Comparator<Object>) (Comparator) s.comparator() : null, null, 0, null, 0, false);
      putAll(m);
    }
    private TreeMap($D d, Comparator<Object> c, Object lo, int lk, Object hi, int hk, boolean rev) { $d = d; $c = c; $lo = lo; $lk = lk; $hi = hi; $hk = hk; $rev = rev; }
    int $cmp(Object a, Object b) { return $c == null ? ((Comparable<Object>) a).compareTo(b) : $c.compare(a, b); }
    int $at(Object k) {
      int lo = 0, hi = $d.n - 1;
      while (lo <= hi) {
        int m = (lo + hi) >>> 1;
        int c = $cmp(k, (($E<K, V>) $d.a[m]).getKey());
        if (c < 0) hi = m - 1; else if (c > 0) lo = m + 1; else return m;
      }
      return -lo - 1;
    }
    int $from() { if ($lk == 0) return 0; int i = $at($lo); return i < 0 ? -i - 1 : $lk == 1 ? i : i + 1; }
    int $to() { if ($hk == 0) return $d.n; int i = $at($hi); return i < 0 ? -i - 1 : $hk == 1 ? i + 1 : i; }
    boolean $in(Object k) {
      if ($lk != 0) { int c = $cmp(k, $lo); if (c < 0 || (c == 0 && $lk == 2)) return false; }
      if ($hk != 0) { int c = $cmp(k, $hi); if (c > 0 || (c == 0 && $hk == 2)) return false; }
      return true;
    }
    $E<K, V> $get(Object k) {
      if (k == null && $c == null) throw new NullPointerException();
      if ($d.n == 0) return null;
      int i = $at(k);
      return i < 0 || !$in(k) ? null : ($E<K, V>) $d.a[i];
    }
    $E<K, V> $i(int i) { return i < $from() || i >= $to() ? null : ($E<K, V>) $d.a[i]; }
    void $rm(int i) { $d.mod++; System.arraycopy($d.a, i + 1, $d.a, i, $d.n - i - 1); $d.a[--$d.n] = null; }
    public int size() { return $lk == 0 && $hk == 0 ? $d.n : Math.max(0, $to() - $from()); }
    public boolean containsKey(Object key) { return $get(key) != null; }
    public V get(Object key) { $E<K, V> e = $get(key); return e == null ? null : e.getValue(); }
    public V put(K key, V value) {
      if (key == null && $c == null) throw new NullPointerException();
      if ($d.n == 0) $cmp(key, key);
      if (!$in(key)) throw new IllegalArgumentException("key out of range");
      int i = $at(key);
      if (i >= 0) return (($E<K, V>) $d.a[i]).setValue(value);
      i = -i - 1;
      if ($d.n == $d.a.length) $d.a = Arrays.copyOf($d.a, $d.n * 2);
      System.arraycopy($d.a, i, $d.a, i + 1, $d.n - i);
      $d.a[i] = new $E<K, V>(key, value);
      $d.n++;
      $d.mod++;
      return null;
    }
    public V remove(Object key) { $E<K, V> e = $get(key); if (e == null) return null; $rm($at(key)); return e.getValue(); }
    public void clear() { if ($lk == 0 && $hk == 0) { $d.a = new Object[16]; $d.n = 0; $d.mod++; } else super.clear(); }
    static <K, V> Map.Entry<K, V> $snap(Map.Entry<K, V> e) { return e == null ? null : new AbstractMap.SimpleImmutableEntry<K, V>(e.getKey(), e.getValue()); }
    static <K, V> K $key(Map.Entry<K, V> e) { return e == null ? null : e.getKey(); }
    static <K, V> K $need(Map.Entry<K, V> e) { if (e == null) throw new NoSuchElementException(); return e.getKey(); }
    $E<K, V> $edge(boolean first) { return $i(first != $rev ? $from() : $to() - 1); }
    $E<K, V> $near(K k, boolean up, boolean eq) {
      if (k == null && $c == null) throw new NullPointerException();
      int i = $at(k);
      if ($rev) up = !up;
      int j;
      if (i >= 0) j = eq ? i : up ? i + 1 : i - 1;
      else j = up ? -i - 1 : -i - 2;
      if (up) j = Math.max(j, $from()); else j = Math.min(j, $to() - 1);
      return $i(j);
    }
    public Map.Entry<K, V> firstEntry() { return $snap($edge(true)); }
    public Map.Entry<K, V> lastEntry() { return $snap($edge(false)); }
    public K firstKey() { return $need($edge(true)); }
    public K lastKey() { return $need($edge(false)); }
    public Map.Entry<K, V> pollFirstEntry() { Map.Entry<K, V> e = firstEntry(); if (e != null) remove(e.getKey()); return e; }
    public Map.Entry<K, V> pollLastEntry() { Map.Entry<K, V> e = lastEntry(); if (e != null) remove(e.getKey()); return e; }
    public Map.Entry<K, V> lowerEntry(K key) { return $snap($near(key, false, false)); }
    public K lowerKey(K key) { return $key($near(key, false, false)); }
    public Map.Entry<K, V> floorEntry(K key) { return $snap($near(key, false, true)); }
    public K floorKey(K key) { return $key($near(key, false, true)); }
    public Map.Entry<K, V> ceilingEntry(K key) { return $snap($near(key, true, true)); }
    public K ceilingKey(K key) { return $key($near(key, true, true)); }
    public Map.Entry<K, V> higherEntry(K key) { return $snap($near(key, true, false)); }
    public K higherKey(K key) { return $key($near(key, true, false)); }
    public Comparator<? super K> comparator() { return (Comparator<? super K>) (Comparator) ($rev ? Collections.reverseOrder($c) : $c); }
    public NavigableMap<K, V> descendingMap() { return new TreeMap<K, V>($d, $c, $lo, $lk, $hi, $hk, !$rev); }
    private NavigableMap<K, V> $cut(boolean f, Object from, boolean fi, boolean t, Object to, boolean ti) {
      if ($rev) { boolean b = f; f = t; t = b; Object o = from; from = to; to = o; b = fi; fi = ti; ti = b; }
      if (f && t && $cmp(from, to) > 0) throw new IllegalArgumentException("fromKey > toKey");
      if (f && !$in2(from) || t && !$in2(to)) throw new IllegalArgumentException(f && !$in2(from) ? "fromKey out of range" : "toKey out of range");
      return new TreeMap<K, V>($d, $c, f ? from : $lo, f ? (fi ? 1 : 2) : $lk, t ? to : $hi, t ? (ti ? 1 : 2) : $hk, $rev);
    }
    private boolean $in2(Object k) { return ($lk == 0 || $cmp(k, $lo) >= 0) && ($hk == 0 || $cmp(k, $hi) <= 0); }
    public NavigableMap<K, V> subMap(K fromKey, boolean fromInclusive, K toKey, boolean toInclusive) { return $cut(true, fromKey, fromInclusive, true, toKey, toInclusive); }
    public NavigableMap<K, V> headMap(K toKey, boolean inclusive) { return $cut(false, null, false, true, toKey, inclusive); }
    public NavigableMap<K, V> tailMap(K fromKey, boolean inclusive) { return $cut(true, fromKey, inclusive, false, null, false); }
    public SortedMap<K, V> subMap(K fromKey, K toKey) { return subMap(fromKey, true, toKey, false); }
    public SortedMap<K, V> headMap(K toKey) { return headMap(toKey, false); }
    public SortedMap<K, V> tailMap(K fromKey) { return tailMap(fromKey, true); }
    public NavigableSet<K> navigableKeySet() { return new TreeSet<K>((TreeMap<K, Object>) (TreeMap) this); }
    public NavigableSet<K> descendingKeySet() { return descendingMap().navigableKeySet(); }
    public Set<K> keySet() { return navigableKeySet(); }
    Iterator<Map.Entry<K, V>> $iter() { return new $It<K, V>(this); }
    static class $It<K, V> implements Iterator<Map.Entry<K, V>> {
      final TreeMap<K, V> m;
      int i;
      int left;
      int last = -1;
      int mod;
      $It(TreeMap<K, V> m) { this.m = m; int a = m.$from(), b = m.$to(); left = Math.max(0, b - a); i = m.$rev ? b - 1 : a; mod = m.$d.mod; }
      public boolean hasNext() { return left > 0; }
      public Map.Entry<K, V> next() {
        if (left <= 0) throw new NoSuchElementException();
        if (m.$d.mod != mod) throw new ConcurrentModificationException();
        last = i;
        i += m.$rev ? -1 : 1;
        left--;
        return (Map.Entry<K, V>) m.$d.a[last];
      }
      public void remove() {
        if (last < 0) throw new IllegalStateException();
        if (m.$d.mod != mod) throw new ConcurrentModificationException();
        m.$rm(last);
        if (!m.$rev) i--;
        last = -1;
        mod = m.$d.mod;
      }
    }
    static class $ES<K, V> extends AbstractSet<Map.Entry<K, V>> {
      final TreeMap<K, V> m;
      $ES(TreeMap<K, V> m) { this.m = m; }
      public int size() { return m.size(); }
      public void clear() { m.clear(); }
      public Iterator<Map.Entry<K, V>> iterator() { return m.$iter(); }
    }
    public Set<Map.Entry<K, V>> entrySet() { return new $ES<K, V>(this); }
    public void forEach(BiConsumer<? super K, ? super V> action) {
      Objects.requireNonNull(action);
      int mod = $d.mod;
      for (Iterator<Map.Entry<K, V>> i = $iter(); i.hasNext(); ) {
        Map.Entry<K, V> e = i.next();
        action.accept(e.getKey(), e.getValue());
        if (mod != $d.mod) throw new ConcurrentModificationException();
      }
    }
    public Object clone() { return new TreeMap<K, V>(this); }
  }`,
  "java.util.SortedSet": r`public interface SortedSet<E> extends Set<E>, SequencedSet<E> {
    Comparator<? super E> comparator();
    SortedSet<E> subSet(E fromElement, E toElement);
    SortedSet<E> headSet(E toElement);
    SortedSet<E> tailSet(E fromElement);
    E first();
    E last();
    SortedSet<E> reversed();
  }`,
  "java.util.NavigableSet": r`public interface NavigableSet<E> extends SortedSet<E> {
    E lower(E e);
    E floor(E e);
    E ceiling(E e);
    E higher(E e);
    E pollFirst();
    E pollLast();
    NavigableSet<E> descendingSet();
    Iterator<E> descendingIterator();
    NavigableSet<E> subSet(E fromElement, boolean fromInclusive, E toElement, boolean toInclusive);
    NavigableSet<E> headSet(E toElement, boolean inclusive);
    NavigableSet<E> tailSet(E fromElement, boolean inclusive);
    default NavigableSet<E> reversed() { return descendingSet(); }
  }`,
  "java.util.TreeSet": r`public class TreeSet<E> extends AbstractSet<E> implements NavigableSet<E>, Cloneable, java.io.Serializable {
    final TreeMap<E, Object> $m;
    TreeSet(TreeMap<E, Object> m) { $m = m; }
    public TreeSet() { $m = new TreeMap<>(); }
    public TreeSet(Comparator<? super E> comparator) { $m = new TreeMap<>(comparator); }
    public TreeSet(Collection<? extends E> c) { $m = c instanceof SortedSet<?> s ? new TreeMap<>((Comparator<? super E>) (Comparator) s.comparator()) : new TreeMap<>(); addAll(c); }
    public Iterator<E> iterator() {
      Iterator<Map.Entry<E, Object>> i = $m.$iter();
      return new Iterator<E>() {
        public boolean hasNext() { return i.hasNext(); }
        public E next() { return i.next().getKey(); }
        public void remove() { i.remove(); }
      };
    }
    public int size() { return $m.size(); }
    public boolean contains(Object o) { return $m.containsKey(o); }
    public boolean add(E e) { return $m.put(e, true) == null; }
    public boolean remove(Object o) { if (!$m.containsKey(o)) return false; $m.remove(o); return true; }
    public void clear() { $m.clear(); }
    public E first() { return $m.firstKey(); }
    public E last() { return $m.lastKey(); }
    public E getFirst() { return $m.firstKey(); }
    public E getLast() { return $m.lastKey(); }
    public E lower(E e) { return $m.lowerKey(e); }
    public E floor(E e) { return $m.floorKey(e); }
    public E ceiling(E e) { return $m.ceilingKey(e); }
    public E higher(E e) { return $m.higherKey(e); }
    public E pollFirst() { Map.Entry<E, ?> e = $m.pollFirstEntry(); return e == null ? null : e.getKey(); }
    public E pollLast() { Map.Entry<E, ?> e = $m.pollLastEntry(); return e == null ? null : e.getKey(); }
    public Comparator<? super E> comparator() { return $m.comparator(); }
    private static <E> NavigableSet<E> $w(NavigableMap<E, Object> m) { return new TreeSet<E>((TreeMap<E, Object>) m); }
    public NavigableSet<E> descendingSet() { return $w($m.descendingMap()); }
    public Iterator<E> descendingIterator() { return descendingSet().iterator(); }
    public NavigableSet<E> subSet(E fromElement, boolean fromInclusive, E toElement, boolean toInclusive) { return $w($m.subMap(fromElement, fromInclusive, toElement, toInclusive)); }
    public NavigableSet<E> headSet(E toElement, boolean inclusive) { return $w($m.headMap(toElement, inclusive)); }
    public NavigableSet<E> tailSet(E fromElement, boolean inclusive) { return $w($m.tailMap(fromElement, inclusive)); }
    public SortedSet<E> subSet(E fromElement, E toElement) { return subSet(fromElement, true, toElement, false); }
    public SortedSet<E> headSet(E toElement) { return headSet(toElement, false); }
    public SortedSet<E> tailSet(E fromElement) { return tailSet(fromElement, true); }
    public Object clone() { return new TreeSet<E>(this); }
  }`,
  "java.util.EnumMap": r`public class EnumMap<K extends Enum<K>, V> extends AbstractMap<K, V> implements java.io.Serializable, Cloneable {
    private final TreeMap<K, V> $t = new TreeMap<>();
    public EnumMap(Class<K> keyType) { Objects.requireNonNull(keyType); }
    public EnumMap(EnumMap<K, ? extends V> m) { $t.putAll(m); }
    public EnumMap(Map<K, ? extends V> m) { if (m.isEmpty() && !(m instanceof EnumMap)) throw new IllegalArgumentException("Specified map is empty"); $t.putAll(m); }
    public int size() { return $t.size(); }
    public V get(Object key) { return key instanceof Enum<?> ? $t.get(key) : null; }
    public boolean containsKey(Object key) { return key instanceof Enum<?> && $t.containsKey(key); }
    public boolean containsValue(Object value) { return $t.containsValue(value); }
    public V put(K key, V value) { return $t.put(key, value); }
    public V remove(Object key) { return key instanceof Enum<?> ? $t.remove(key) : null; }
    public void clear() { $t.clear(); }
    public Set<Map.Entry<K, V>> entrySet() { return $t.entrySet(); }
    public EnumMap<K, V> clone() { return new EnumMap<K, V>(this); }
  }`,
  "java.util.EnumSet": r`public abstract class EnumSet<E extends Enum<E>> extends AbstractSet<E> implements Cloneable, java.io.Serializable {
    EnumSet() { }
    abstract Object[] $all();
    static class $S<E extends Enum<E>> extends EnumSet<E> {
      final TreeSet<E> s = new TreeSet<>();
      final Object[] all;
      $S(Object[] all) { this.all = all; }
      Object[] $all() { return all; }
      public Iterator<E> iterator() { return s.iterator(); }
      public int size() { return s.size(); }
      public boolean contains(Object o) { return o instanceof Enum<?> && s.contains(o); }
      public boolean add(E e) { return s.add(e); }
      public boolean remove(Object o) { return o instanceof Enum<?> && s.remove(o); }
      public void clear() { s.clear(); }
    }
    public static <E extends Enum<E>> EnumSet<E> noneOf(Class<E> elementType) { return new $S<E>(Enum.$values(elementType)); }
    public static <E extends Enum<E>> EnumSet<E> allOf(Class<E> elementType) { EnumSet<E> s = noneOf(elementType); for (Object o : s.$all()) s.add((E) o); return s; }
    public static <E extends Enum<E>> EnumSet<E> copyOf(Collection<E> c) {
      if (c.isEmpty() && !(c instanceof EnumSet)) throw new IllegalArgumentException("Collection is empty");
      EnumSet<E> s = c instanceof EnumSet<E> x ? new $S<E>(x.$all()) : noneOf(c.iterator().next().getDeclaringClass());
      s.addAll(c);
      return s;
    }
    public static <E extends Enum<E>> EnumSet<E> complementOf(EnumSet<E> s) { EnumSet<E> r = new $S<E>(s.$all()); for (Object o : s.$all()) if (!s.contains(o)) r.add((E) o); return r; }
    public static <E extends Enum<E>> EnumSet<E> of(E e) { EnumSet<E> s = noneOf(e.getDeclaringClass()); s.add(e); return s; }
    public static <E extends Enum<E>> EnumSet<E> of(E e1, E e2) { EnumSet<E> s = of(e1); s.add(e2); return s; }
    public static <E extends Enum<E>> EnumSet<E> of(E e1, E e2, E e3) { EnumSet<E> s = of(e1, e2); s.add(e3); return s; }
    public static <E extends Enum<E>> EnumSet<E> of(E e1, E e2, E e3, E e4) { EnumSet<E> s = of(e1, e2, e3); s.add(e4); return s; }
    public static <E extends Enum<E>> EnumSet<E> of(E e1, E e2, E e3, E e4, E e5) { EnumSet<E> s = of(e1, e2, e3, e4); s.add(e5); return s; }
    public static <E extends Enum<E>> EnumSet<E> of(E first, E... rest) { EnumSet<E> s = of(first); for (E e : rest) s.add(e); return s; }
    public static <E extends Enum<E>> EnumSet<E> range(E from, E to) {
      if (from.compareTo(to) > 0) throw new IllegalArgumentException(from + " > " + to);
      EnumSet<E> s = noneOf(from.getDeclaringClass());
      for (Object o : s.$all()) { E e = (E) o; if (e.compareTo(from) >= 0 && e.compareTo(to) <= 0) s.add(e); }
      return s;
    }
  }`,
  "java.util.Comparator": r`@FunctionalInterface public interface Comparator<T> {
    int compare(T o1, T o2);
    boolean equals(Object obj);
    default Comparator<T> reversed() { return Collections.reverseOrder(this); }
    default Comparator<T> thenComparing(Comparator<? super T> other) {
      Objects.requireNonNull(other);
      return (a, b) -> { int r = compare(a, b); return r != 0 ? r : other.compare(a, b); };
    }
    default <U> Comparator<T> thenComparing(Function<? super T, ? extends U> keyExtractor, Comparator<? super U> keyComparator) { return thenComparing(comparing(keyExtractor, keyComparator)); }
    default <U extends Comparable<? super U>> Comparator<T> thenComparing(Function<? super T, ? extends U> keyExtractor) { return thenComparing(comparing(keyExtractor)); }
    default Comparator<T> thenComparingInt(ToIntFunction<? super T> keyExtractor) { return thenComparing(comparingInt(keyExtractor)); }
    default Comparator<T> thenComparingLong(ToLongFunction<? super T> keyExtractor) { return thenComparing(comparingLong(keyExtractor)); }
    default Comparator<T> thenComparingDouble(ToDoubleFunction<? super T> keyExtractor) { return thenComparing(comparingDouble(keyExtractor)); }
    static <T extends Comparable<? super T>> Comparator<T> reverseOrder() { return Collections.reverseOrder(); }
    static <T extends Comparable<? super T>> Comparator<T> naturalOrder() { return (Comparator<T>) (Comparator) Collections.$NATURAL; }
    static <T> Comparator<T> nullsFirst(Comparator<? super T> comparator) { return (a, b) -> a == null ? (b == null ? 0 : -1) : b == null ? 1 : comparator == null ? 0 : comparator.compare(a, b); }
    static <T> Comparator<T> nullsLast(Comparator<? super T> comparator) { return (a, b) -> a == null ? (b == null ? 0 : 1) : b == null ? -1 : comparator == null ? 0 : comparator.compare(a, b); }
    static <T, U> Comparator<T> comparing(Function<? super T, ? extends U> keyExtractor, Comparator<? super U> keyComparator) {
      Objects.requireNonNull(keyExtractor);
      Objects.requireNonNull(keyComparator);
      return (a, b) -> keyComparator.compare(keyExtractor.apply(a), keyExtractor.apply(b));
    }
    static <T, U extends Comparable<? super U>> Comparator<T> comparing(Function<? super T, ? extends U> keyExtractor) {
      Objects.requireNonNull(keyExtractor);
      return (a, b) -> keyExtractor.apply(a).compareTo(keyExtractor.apply(b));
    }
    static <T> Comparator<T> comparingInt(ToIntFunction<? super T> keyExtractor) { Objects.requireNonNull(keyExtractor); return (a, b) -> Integer.compare(keyExtractor.applyAsInt(a), keyExtractor.applyAsInt(b)); }
    static <T> Comparator<T> comparingLong(ToLongFunction<? super T> keyExtractor) { Objects.requireNonNull(keyExtractor); return (a, b) -> Long.compare(keyExtractor.applyAsLong(a), keyExtractor.applyAsLong(b)); }
    static <T> Comparator<T> comparingDouble(ToDoubleFunction<? super T> keyExtractor) { Objects.requireNonNull(keyExtractor); return (a, b) -> Double.compare(keyExtractor.applyAsDouble(a), keyExtractor.applyAsDouble(b)); }
  }`,
  "java.util.Collections": r`public class Collections {
    private Collections() { }
    static final Comparator<Object> $NATURAL = new Comparator<Object>() {
      public int compare(Object a, Object b) { return ((Comparable<Object>) a).compareTo(b); }
      public Comparator<Object> reversed() { return $REVERSE; }
    };
    static final Comparator<Object> $REVERSE = new Comparator<Object>() {
      public int compare(Object a, Object b) { return ((Comparable<Object>) b).compareTo(a); }
      public Comparator<Object> reversed() { return $NATURAL; }
    };
    public static <T extends Comparable<? super T>> void sort(List<T> list) { list.sort(null); }
    public static <T> void sort(List<T> list, Comparator<? super T> c) { list.sort(c); }
    public static <T> int binarySearch(List<? extends Comparable<? super T>> list, T key) { return $bs((List) list, key, null); }
    public static <T> int binarySearch(List<? extends T> list, T key, Comparator<? super T> c) { return $bs((List) list, key, (Comparator) c); }
    private static int $bs(List<Object> l, Object key, Comparator<Object> c) {
      if (c == null) c = $NATURAL;
      int lo = 0, hi = l.size() - 1;
      while (lo <= hi) { int m = (lo + hi) >>> 1; int r = c.compare(l.get(m), key); if (r < 0) lo = m + 1; else if (r > 0) hi = m - 1; else return m; }
      return -(lo + 1);
    }
    public static void reverse(List<?> list) { List<Object> l = (List<Object>) list; for (int i = 0, j = l.size() - 1; i < j; i++, j--) l.set(i, l.set(j, l.get(i))); }
    public static void shuffle(List<?> list) { shuffle(list, new Random()); }
    public static void shuffle(List<?> list, Random rnd) { for (int i = list.size(); i > 1; i--) swap(list, i - 1, rnd.nextInt(i)); }
    public static void swap(List<?> list, int i, int j) { List<Object> l = (List<Object>) list; l.set(i, l.set(j, l.get(i))); }
    public static <T> void fill(List<? super T> list, T obj) { for (int i = 0; i < list.size(); i++) list.set(i, obj); }
    public static <T extends Object & Comparable<? super T>> T min(Collection<? extends T> coll) {
      Iterator<? extends T> i = coll.iterator();
      T c = i.next();
      while (i.hasNext()) { T n = i.next(); if (n.compareTo(c) < 0) c = n; }
      return c;
    }
    public static <T> T min(Collection<? extends T> coll, Comparator<? super T> comp) {
      if (comp == null) comp = (Comparator<T>) (Comparator) $NATURAL;
      Iterator<? extends T> i = coll.iterator();
      T c = i.next();
      while (i.hasNext()) { T n = i.next(); if (comp.compare(n, c) < 0) c = n; }
      return c;
    }
    public static <T extends Object & Comparable<? super T>> T max(Collection<? extends T> coll) {
      Iterator<? extends T> i = coll.iterator();
      T c = i.next();
      while (i.hasNext()) { T n = i.next(); if (n.compareTo(c) > 0) c = n; }
      return c;
    }
    public static <T> T max(Collection<? extends T> coll, Comparator<? super T> comp) {
      if (comp == null) comp = (Comparator<T>) (Comparator) $NATURAL;
      Iterator<? extends T> i = coll.iterator();
      T c = i.next();
      while (i.hasNext()) { T n = i.next(); if (comp.compare(n, c) > 0) c = n; }
      return c;
    }
    public static void rotate(List<?> list, int distance) {
      List<Object> l = (List<Object>) list;
      int n = l.size();
      if (n == 0) return;
      Object[] a = l.toArray();
      for (int i = 0; i < n; i++) l.set(Math.floorMod(i + distance, n), a[i]);
    }
    public static <T> boolean replaceAll(List<T> list, T oldVal, T newVal) { boolean r = false; for (int i = 0; i < list.size(); i++) if (Objects.equals(oldVal, list.get(i))) { list.set(i, newVal); r = true; } return r; }
    static class $UC<E> extends AbstractCollection<E> {
      final Collection<? extends E> c;
      $UC(Collection<? extends E> c) { this.c = Objects.requireNonNull(c); }
      public int size() { return c.size(); }
      public boolean contains(Object o) { return c.contains(o); }
      public String toString() { return c.toString(); }
      public boolean add(E e) { throw new UnsupportedOperationException(); }
      public boolean remove(Object o) { throw new UnsupportedOperationException(); }
      public boolean addAll(Collection<? extends E> x) { throw new UnsupportedOperationException(); }
      public boolean removeAll(Collection<?> x) { throw new UnsupportedOperationException(); }
      public boolean retainAll(Collection<?> x) { throw new UnsupportedOperationException(); }
      public boolean removeIf(Predicate<? super E> f) { throw new UnsupportedOperationException(); }
      public void clear() { throw new UnsupportedOperationException(); }
      public Iterator<E> iterator() {
        Iterator<? extends E> i = c.iterator();
        return new Iterator<E>() {
          public boolean hasNext() { return i.hasNext(); }
          public E next() { return i.next(); }
          public void remove() { throw new UnsupportedOperationException(); }
        };
      }
    }
    static class $US<E> extends $UC<E> implements Set<E> {
      $US(Set<? extends E> s) { super(s); }
      public boolean equals(Object o) { return o == this || c.equals(o); }
      public int hashCode() { return c.hashCode(); }
    }
    static class $UL<E> extends AbstractList<E> implements RandomAccess {
      final List<? extends E> l;
      $UL(List<? extends E> l) { this.l = Objects.requireNonNull(l); }
      public int size() { return l.size(); }
      public E get(int i) { return l.get(i); }
      public Iterator<E> iterator() { return new $UC<E>(l).iterator(); }
      public boolean add(E e) { throw new UnsupportedOperationException(); }
      public boolean remove(Object o) { throw new UnsupportedOperationException(); }
      public boolean addAll(Collection<? extends E> x) { throw new UnsupportedOperationException(); }
      public boolean addAll(int i, Collection<? extends E> x) { throw new UnsupportedOperationException(); }
      public boolean removeAll(Collection<?> x) { throw new UnsupportedOperationException(); }
      public boolean retainAll(Collection<?> x) { throw new UnsupportedOperationException(); }
      public boolean removeIf(Predicate<? super E> f) { throw new UnsupportedOperationException(); }
      public void replaceAll(UnaryOperator<E> f) { throw new UnsupportedOperationException(); }
      public void sort(Comparator<? super E> c) { throw new UnsupportedOperationException(); }
      public void clear() { throw new UnsupportedOperationException(); }
      public E removeFirst() { throw new UnsupportedOperationException(); }
      public E removeLast() { throw new UnsupportedOperationException(); }
      public String toString() { return l.toString(); }
    }
    static class $UM<K, V> extends AbstractMap<K, V> {
      final Map<? extends K, ? extends V> m;
      $UM(Map<? extends K, ? extends V> m) { this.m = Objects.requireNonNull(m); }
      static UnsupportedOperationException no() { return new UnsupportedOperationException(); }
      public int size() { return m.size(); }
      public boolean containsKey(Object k) { return m.containsKey(k); }
      public V get(Object k) { return m.get(k); }
      public Set<Map.Entry<K, V>> entrySet() {
        Map<K, V> x = (Map<K, V>) m;
        return new $ImmMap.$ES<K, V>(x);
      }
      public Set<K> keySet() { return new $US<K>(m.keySet()); }
      public Collection<V> values() { return new $UC<V>(m.values()); }
      public V put(K key, V value) { throw no(); }
      public V remove(Object key) { throw no(); }
      public void putAll(Map<? extends K, ? extends V> x) { throw no(); }
      public void clear() { throw no(); }
      public void replaceAll(BiFunction<? super K, ? super V, ? extends V> f) { throw no(); }
      public V putIfAbsent(K key, V value) { throw no(); }
      public boolean remove(Object key, Object value) { throw no(); }
      public boolean replace(K key, V a, V b) { throw no(); }
      public V replace(K key, V value) { throw no(); }
      public V computeIfAbsent(K key, Function<? super K, ? extends V> f) { throw no(); }
      public V computeIfPresent(K key, BiFunction<? super K, ? super V, ? extends V> f) { throw no(); }
      public V compute(K key, BiFunction<? super K, ? super V, ? extends V> f) { throw no(); }
      public V merge(K key, V value, BiFunction<? super V, ? super V, ? extends V> f) { throw no(); }
      public String toString() { return m.toString(); }
    }
    public static <T> Collection<T> unmodifiableCollection(Collection<? extends T> c) { return new $UC<T>(c); }
    public static <T> Set<T> unmodifiableSet(Set<? extends T> s) { return new $US<T>(s); }
    public static <T> List<T> unmodifiableList(List<? extends T> list) { return new $UL<T>(list); }
    public static <K, V> Map<K, V> unmodifiableMap(Map<? extends K, ? extends V> m) { return new $UM<K, V>(m); }
    public static <T> List<T> synchronizedList(List<T> list) { return list; }
    public static <K, V> Map<K, V> synchronizedMap(Map<K, V> m) { return m; }
    public static final List EMPTY_LIST = $Imm.$any(new Object[0]);
    public static <T> List<T> emptyList() { return $Imm.$any(new Object[0]); }
    public static <T> Set<T> emptySet() { return new $US<T>(new HashSet<T>()); }
    public static <K, V> Map<K, V> emptyMap() { return new $UM<K, V>(new HashMap<K, V>()); }
    public static <T> Iterator<T> emptyIterator() { return Collections.<T>emptyList().iterator(); }
    public static <T> Set<T> singleton(T o) { Set<T> s = new HashSet<>(); s.add(o); return new $US<T>(s); }
    public static <T> List<T> singletonList(T o) { return $Imm.$any(new Object[] {o}); }
    public static <K, V> Map<K, V> singletonMap(K key, V value) { Map<K, V> m = new HashMap<>(); m.put(key, value); return new $UM<K, V>(m); }
    public static <T> List<T> nCopies(int n, T o) {
      if (n < 0) throw new IllegalArgumentException("List length = " + n);
      Object[] a = new Object[n];
      Arrays.fill(a, o);
      return $Imm.$any(a);
    }
    public static <T> Comparator<T> reverseOrder() { return (Comparator<T>) (Comparator) $REVERSE; }
    public static <T> Comparator<T> reverseOrder(Comparator<T> cmp) {
      if (cmp == null || cmp == $NATURAL) return reverseOrder();
      if (cmp == $REVERSE) return (Comparator<T>) (Comparator) $NATURAL;
      return (a, b) -> cmp.compare(b, a);
    }
    public static int frequency(Collection<?> c, Object o) { int r = 0; for (Object e : c) if (Objects.equals(o, e)) r++; return r; }
    public static boolean disjoint(Collection<?> c1, Collection<?> c2) { for (Object e : c1) if (c2.contains(e)) return false; return true; }
    public static <T> boolean addAll(Collection<? super T> c, T... elements) { boolean r = false; for (T e : elements) r |= c.add(e); return r; }
  }`,
  "java.util.Objects": r`public final class Objects {
    private Objects() { }
    public static boolean equals(Object a, Object b) { return (a == b) || (a != null && a.equals(b)); }
    public static boolean deepEquals(Object a, Object b) { return a == b || (a != null && b != null && Arrays.deepEquals(new Object[] {a}, new Object[] {b})); }
    public static int hashCode(Object o) { return o != null ? o.hashCode() : 0; }
    public static int hash(Object... values) { return Arrays.hashCode(values); }
    public static String toString(Object o) { return String.valueOf(o); }
    public static String toString(Object o, String nullDefault) { return (o != null) ? o.toString() : nullDefault; }
    public static <T> int compare(T a, T b, Comparator<? super T> c) { return (a == b) ? 0 : c.compare(a, b); }
    public static <T> T requireNonNull(T obj) { if (obj == null) throw new NullPointerException(); return obj; }
    public static <T> T requireNonNull(T obj, String message) { if (obj == null) throw new NullPointerException(message); return obj; }
    public static <T> T requireNonNull(T obj, Supplier<String> messageSupplier) { if (obj == null) throw new NullPointerException(messageSupplier == null ? null : messageSupplier.get()); return obj; }
    public static <T> T requireNonNullElse(T obj, T defaultObj) { return (obj != null) ? obj : requireNonNull(defaultObj, "defaultObj"); }
    public static <T> T requireNonNullElseGet(T obj, Supplier<? extends T> supplier) { return (obj != null) ? obj : requireNonNull(requireNonNull(supplier, "supplier").get(), "supplier.get()"); }
    public static boolean isNull(Object obj) { return obj == null; }
    public static boolean nonNull(Object obj) { return obj != null; }
    public static int checkIndex(int index, int length) { if (index < 0 || index >= length) throw new IndexOutOfBoundsException("Index " + index + " out of bounds for length " + length); return index; }
  }`,
  "java.util.StringJoiner": r`public final class StringJoiner {
    private final String p, d, s;
    private StringBuilder b;
    private String empty;
    public StringJoiner(CharSequence delimiter) { this(delimiter, "", ""); }
    public StringJoiner(CharSequence delimiter, CharSequence prefix, CharSequence suffix) {
      Objects.requireNonNull(prefix, "The prefix must not be null");
      Objects.requireNonNull(delimiter, "The delimiter must not be null");
      Objects.requireNonNull(suffix, "The suffix must not be null");
      p = prefix.toString(); d = delimiter.toString(); s = suffix.toString();
    }
    public StringJoiner setEmptyValue(CharSequence emptyValue) { empty = emptyValue.toString(); return this; }
    public String toString() { return b == null ? (empty != null ? empty : p + s) : p + b + s; }
    public StringJoiner add(CharSequence newElement) { if (b == null) b = new StringBuilder(); else b.append(d); b.append(String.valueOf(newElement)); return this; }
    public StringJoiner merge(StringJoiner other) { if (other.b != null) add(other.b.toString()); return this; }
    public int length() { return toString().length(); }
  }`,
  "java.util.StringTokenizer": r`public class StringTokenizer {
    private final String s, d;
    private int p;
    public StringTokenizer(String str) { this(str, " \t\n\r\f"); }
    public StringTokenizer(String str, String delim) { s = Objects.requireNonNull(str); d = delim; }
    private int $skip(int i) { while (i < s.length() && d.indexOf(s.charAt(i)) >= 0) i++; return i; }
    public boolean hasMoreTokens() { return $skip(p) < s.length(); }
    public boolean hasMoreElements() { return hasMoreTokens(); }
    public String nextToken() {
      int i = $skip(p);
      if (i >= s.length()) throw new NoSuchElementException();
      int j = i;
      while (j < s.length() && d.indexOf(s.charAt(j)) < 0) j++;
      p = j;
      return s.substring(i, j);
    }
    public int countTokens() { int save = p, n = 0; while (hasMoreTokens()) { nextToken(); n++; } p = save; return n; }
  }`,
  "java.util.Locale": r`public final class Locale implements Cloneable, java.io.Serializable {
    private final String l, c;
    public static final Locale US = new Locale("en", "US");
    public static final Locale ENGLISH = new Locale("en", "");
    public static final Locale UK = new Locale("en", "GB");
    public static final Locale ROOT = new Locale("", "");
    public Locale(String language) { this(language, ""); }
    public Locale(String language, String country) { l = language.toLowerCase(); c = country.toUpperCase(); }
    public static Locale of(String language) { return new Locale(language, ""); }
    public static Locale of(String language, String country) { return new Locale(language, country); }
    public static Locale forLanguageTag(String languageTag) { int i = languageTag.indexOf('-'); return i < 0 ? new Locale(languageTag, "") : new Locale(languageTag.substring(0, i), languageTag.substring(i + 1)); }
    public static Locale getDefault() { return US; }
    public static void setDefault(Locale newLocale) { $def = newLocale; }
    private static Locale $def;
    public String getLanguage() { return l; }
    public String getCountry() { return c; }
    public String toLanguageTag() { return l.isEmpty() ? "und" : c.isEmpty() ? l : l + "-" + c; }
    public String toString() { return c.isEmpty() ? l : l + "_" + c; }
    public boolean equals(Object o) { return o instanceof Locale x && l.equals(x.l) && c.equals(x.c); }
    public int hashCode() { return l.hashCode() * 31 + c.hashCode(); }
    static String $format(Locale loc, String f, Object[] args) {
      if (f == null) throw new NullPointerException();
      if (args == null) args = new Object[] {null};
      String[] t = new String[args.length];
      for (int i = 0; i < t.length; i++) t[i] = args[i] == null ? "null" : args[i].toString();
      if (loc == null) loc = $def;
      return $fmt(loc == null ? "en" : loc.l, f, args, t);
    }
    private static native String $fmt(String lang, String f, Object[] args, String[] texts);
  }`,
  "java.util.Random": r`public class Random implements java.io.Serializable {
    private long $s;
    private double $g;
    private boolean $has;
    public Random() { this($fresh()); }
    public Random(long seed) { setSeed(seed); }
    private static native long $fresh();
    public void setSeed(long seed) { $s = (seed ^ 0x5DEECE66DL) & ((1L << 48) - 1); $has = false; }
    protected int next(int bits) { $s = ($s * 0x5DEECE66DL + 0xBL) & ((1L << 48) - 1); return (int) ($s >>> (48 - bits)); }
    public int nextInt() { return next(32); }
    public int nextInt(int bound) {
      if (bound <= 0) throw new IllegalArgumentException("bound must be positive");
      int r = next(31);
      int m = bound - 1;
      if ((bound & m) == 0) return (int) ((bound * (long) r) >> 31);
      for (int u = r; u - (r = u % bound) + m < 0; u = next(31)) ;
      return r;
    }
    public int nextInt(int origin, int bound) {
      if (origin >= bound) throw new IllegalArgumentException("bound must be greater than origin");
      int r = nextInt();
      int n = bound - origin, m = n - 1;
      if ((n & m) == 0) return (r & m) + origin;
      if (n > 0) { for (int u = r >>> 1; u + m - (r = u % n) < 0; u = nextInt() >>> 1) ; return r + origin; }
      while (r < origin || r >= bound) r = nextInt();
      return r;
    }
    public long nextLong() { return ((long) (next(32)) << 32) + next(32); }
    public boolean nextBoolean() { return next(1) != 0; }
    public float nextFloat() { return next(24) / (float) (1 << 24); }
    public double nextDouble() { return (((long) (next(26)) << 27) + next(27)) * 1.1102230246251565E-16; }
    public double nextDouble(double bound) { if (!(bound > 0 && bound < Double.POSITIVE_INFINITY)) throw new IllegalArgumentException("bound must be finite and positive"); double r = nextDouble() * bound; return r >= bound ? Math.nextDown(bound) : r; }
    public long nextLong(long bound) { if (bound <= 0) throw new IllegalArgumentException("bound must be positive"); return nextLong(0, bound); }
    public long nextLong(long origin, long bound) {
      if (origin >= bound) throw new IllegalArgumentException("bound must be greater than origin");
      long r = nextLong(), n = bound - origin, m = n - 1;
      if ((n & m) == 0L) return (r & m) + origin;
      if (n > 0L) { for (long u = r >>> 1; u + m - (r = u % n) < 0L; u = nextLong() >>> 1) ; return r + origin; }
      while (r < origin || r >= bound) r = nextLong();
      return r;
    }
    public double nextDouble(double origin, double bound) { double r = nextDouble() * (bound - origin) + origin; return r >= bound ? Math.nextDown(bound) : r; }
    public double nextGaussian() {
      if ($has) { $has = false; return $g; }
      double v1, v2, s;
      do { v1 = 2 * nextDouble() - 1; v2 = 2 * nextDouble() - 1; s = v1 * v1 + v2 * v2; } while (s >= 1 || s == 0);
      double m = Math.sqrt(-2 * Math.log(s) / s);
      $g = v2 * m;
      $has = true;
      return v1 * m;
    }
    public void nextBytes(byte[] bytes) { for (int i = 0; i < bytes.length; ) for (int r = nextInt(), n = Math.min(bytes.length - i, 4); n-- > 0; r >>= 8) bytes[i++] = (byte) r; }
    public IntStream ints() { return IntStream.generate(() -> nextInt()); }
    public IntStream ints(long streamSize) { return ints().limit(streamSize); }
    public IntStream ints(int origin, int bound) { return IntStream.generate(() -> nextInt(origin, bound)); }
    public IntStream ints(long streamSize, int origin, int bound) { return ints(origin, bound).limit(streamSize); }
    public DoubleStream doubles() { return DoubleStream.generate(() -> nextDouble()); }
    public DoubleStream doubles(long streamSize) { return doubles().limit(streamSize); }
  }`,
  "java.util.Scanner": r`public final class Scanner implements Iterator<String>, java.io.Closeable {
    private boolean $closed;
    public Scanner(java.io.InputStream source) { Objects.requireNonNull(source, "source"); $init(null); }
    public Scanner(String source) { $init(Objects.requireNonNull(source)); }
    private native void $init(String s);
    private native String $peek();
    private native String $take();
    private native String $line(boolean take);
    private native boolean $end();
    private void $open() { if ($closed) throw new IllegalStateException("Scanner closed"); }
    public void close() { $closed = true; }
    public boolean hasNext() { $open(); return $peek() != null; }
    public String next() { $open(); if ($peek() == null) throw new NoSuchElementException(); return $take(); }
    public boolean hasNextLine() { $open(); return $line(false) != null; }
    public String nextLine() { $open(); String s = $line(true); if (s == null) throw new NoSuchElementException("No line found"); return s; }
    private String $tok() { $open(); String s = $peek(); if (s == null) throw new NoSuchElementException(); return s; }
    private static boolean $isInt(String s) { return s != null && s.matches("[+-]?([0-9]+|[1-9][0-9]{0,2}(,[0-9]{3})+)"); }
    private static boolean $isDec(String s) { return s != null && s.matches("[+-]?(([0-9]+|[1-9][0-9]{0,2}(,[0-9]{3})+)(\\.[0-9]*)?|\\.[0-9]+)([eE][+-]?[0-9]+)?|NaN|[+-]?Infinity"); }
    private static boolean $fits(String s, long lo, long hi) {
      try { long v = Long.parseLong(s.replace(",", "")); return v >= lo && v <= hi; } catch (NumberFormatException e) { return false; }
    }
    private String $int(long lo, long hi) {
      String s = $tok();
      if (!$isInt(s)) throw new InputMismatchException();
      s = s.replace(",", "");
      if (!$fits(s, lo, hi)) throw new InputMismatchException("For input string: \"" + s + "\"");
      $take();
      return s;
    }
    public boolean hasNextInt() { $open(); String s = $peek(); return $isInt(s) && $fits(s, Integer.MIN_VALUE, Integer.MAX_VALUE); }
    public int nextInt() { return (int) Long.parseLong($int(Integer.MIN_VALUE, Integer.MAX_VALUE)); }
    public boolean hasNextLong() { $open(); String s = $peek(); return $isInt(s) && $fits(s, Long.MIN_VALUE, Long.MAX_VALUE); }
    public long nextLong() { return Long.parseLong($int(Long.MIN_VALUE, Long.MAX_VALUE)); }
    public short nextShort() { return (short) Long.parseLong($int(-32768, 32767)); }
    public byte nextByte() { return (byte) Long.parseLong($int(-128, 127)); }
    public boolean hasNextDouble() { $open(); return $isDec($peek()); }
    public double nextDouble() { String s = $tok(); if (!$isDec(s)) throw new InputMismatchException(); $take(); return Double.parseDouble(s.replace(",", "")); }
    public float nextFloat() { return (float) nextDouble(); }
    public boolean hasNextBoolean() { $open(); String s = $peek(); return s != null && (s.equalsIgnoreCase("true") || s.equalsIgnoreCase("false")); }
    public boolean nextBoolean() { if (!hasNextBoolean()) { $tok(); throw new InputMismatchException(); } return Boolean.parseBoolean($take()); }
    public java.math.BigDecimal nextBigDecimal() { String s = $tok(); if (!$isDec(s)) throw new InputMismatchException(); $take(); return new java.math.BigDecimal(s.replace(",", "")); }
    public Scanner useLocale(Locale locale) { if (!locale.getLanguage().equals("en") && !locale.getLanguage().isEmpty()) System.$unsupported("Scanner.useLocale com vírgula decimal"); return this; }
  }`,
  "java.util.ComparableTimSort": r`class ComparableTimSort {
    static void sort(Object[] a, int lo, int hi) {
      int runHi = lo + 1;
      if (((Comparable) a[runHi++]).compareTo(a[lo]) < 0) {
        while (runHi < hi && ((Comparable) a[runHi]).compareTo(a[runHi - 1]) < 0) runHi++;
        for (int i = lo, j = runHi - 1; i < j; i++, j--) { Object t = a[i]; a[i] = a[j]; a[j] = t; }
      } else while (runHi < hi && ((Comparable) a[runHi]).compareTo(a[runHi - 1]) >= 0) runHi++;
      for (int start = runHi; start < hi; start++) {
        Comparable pivot = (Comparable) a[start];
        int left = lo, right = start;
        while (left < right) { int mid = (left + right) >>> 1; if (pivot.compareTo(a[mid]) < 0) right = mid; else left = mid + 1; }
        System.arraycopy(a, left, a, left + 1, start - left);
        a[left] = pivot;
      }
    }
  }`,
  "java.util.Arrays": "",
};

const FN: [string, string][] = [
  [
    "Function<T, R>",
    "R apply(T t); default <V> Function<V, R> compose(Function<? super V, ? extends T> before) { Objects.requireNonNull(before); return (V v) -> apply(before.apply(v)); } default <V> Function<T, V> andThen(Function<? super R, ? extends V> after) { Objects.requireNonNull(after); return (T t) -> after.apply(apply(t)); } static <T> Function<T, T> identity() { return t -> t; }",
  ],
  [
    "BiFunction<T, U, R>",
    "R apply(T t, U u); default <V> BiFunction<T, U, V> andThen(Function<? super R, ? extends V> after) { Objects.requireNonNull(after); return (T t, U u) -> after.apply(apply(t, u)); }",
  ],
  [
    "UnaryOperator<T> extends Function<T, T>",
    "static <T> UnaryOperator<T> identity() { return t -> t; }",
  ],
  [
    "BinaryOperator<T> extends BiFunction<T, T, T>",
    "static <T> BinaryOperator<T> minBy(Comparator<? super T> comparator) { return (a, b) -> comparator.compare(a, b) <= 0 ? a : b; } static <T> BinaryOperator<T> maxBy(Comparator<? super T> comparator) { return (a, b) -> comparator.compare(a, b) >= 0 ? a : b; }",
  ],
  ["Supplier<T>", "T get();"],
  [
    "Consumer<T>",
    "void accept(T t); default Consumer<T> andThen(Consumer<? super T> after) { Objects.requireNonNull(after); return (T t) -> { accept(t); after.accept(t); }; }",
  ],
  [
    "BiConsumer<T, U>",
    "void accept(T t, U u); default BiConsumer<T, U> andThen(BiConsumer<? super T, ? super U> after) { Objects.requireNonNull(after); return (l, r) -> { accept(l, r); after.accept(l, r); }; }",
  ],
  [
    "Predicate<T>",
    "boolean test(T t); default Predicate<T> and(Predicate<? super T> other) { Objects.requireNonNull(other); return (t) -> test(t) && other.test(t); } default Predicate<T> negate() { return (t) -> !test(t); } default Predicate<T> or(Predicate<? super T> other) { Objects.requireNonNull(other); return (t) -> test(t) || other.test(t); } static <T> Predicate<T> isEqual(Object targetRef) { return o -> Objects.equals(targetRef, o); } static <T> Predicate<T> not(Predicate<? super T> target) { Objects.requireNonNull(target); return (Predicate<T>) target.negate(); }",
  ],
  [
    "BiPredicate<T, U>",
    "boolean test(T t, U u); default BiPredicate<T, U> and(BiPredicate<? super T, ? super U> other) { return (T t, U u) -> test(t, u) && other.test(t, u); } default BiPredicate<T, U> negate() { return (T t, U u) -> !test(t, u); } default BiPredicate<T, U> or(BiPredicate<? super T, ? super U> other) { return (T t, U u) -> test(t, u) || other.test(t, u); }",
  ],
  ["BooleanSupplier", "boolean getAsBoolean();"],
];
const P: [string, string][] = [
  ["Int", "int"],
  ["Long", "long"],
  ["Double", "double"],
];
for (const [N, p] of P) {
  FN.push(
    [`${N}Function<R>`, `R apply(${p} value);`],
    [
      `${N}Consumer`,
      `void accept(${p} value); default ${N}Consumer andThen(${N}Consumer after) { Objects.requireNonNull(after); return (${p} t) -> { accept(t); after.accept(t); }; }`,
    ],
    [`${N}Supplier`, `${p} getAs${N}();`],
    [
      `${N}Predicate`,
      `boolean test(${p} value); default ${N}Predicate and(${N}Predicate other) { return (value) -> test(value) && other.test(value); } default ${N}Predicate negate() { return (value) -> !test(value); } default ${N}Predicate or(${N}Predicate other) { return (value) -> test(value) || other.test(value); }`,
    ],
    [
      `${N}UnaryOperator`,
      `${p} applyAs${N}(${p} operand); default ${N}UnaryOperator compose(${N}UnaryOperator before) { return (${p} v) -> applyAs${N}(before.applyAs${N}(v)); } default ${N}UnaryOperator andThen(${N}UnaryOperator after) { return (${p} t) -> after.applyAs${N}(applyAs${N}(t)); } static ${N}UnaryOperator identity() { return t -> t; }`,
    ],
    [`${N}BinaryOperator`, `${p} applyAs${N}(${p} left, ${p} right);`],
    [`To${N}Function<T>`, `${p} applyAs${N}(T value);`],
    [`To${N}BiFunction<T, U>`, `${p} applyAs${N}(T t, U u);`],
    [`Obj${N}Consumer<T>`, `void accept(T t, ${p} value);`],
  );
  for (const [M, q] of P)
    if (M !== N) FN.push([`${N}To${M}Function`, `${q} applyAs${M}(${p} value);`]);
}
for (const [head, body] of FN) {
  const name = /^\w+/.exec(head)?.[0] as string;
  UTIL[`java.util.function.${name}`] = `@FunctionalInterface public interface ${head} { ${body} }`;
}

// ---------- Arrays ----------
const each = (
  f: (p: string, box: string) => string,
  types = "int long double char boolean byte short float",
): string =>
  types
    .split(" ")
    .map((p) =>
      f(
        p,
        p === "int"
          ? "Integer"
          : p === "char"
            ? "Character"
            : `${p[0]?.toUpperCase()}${p.slice(1)}`,
      ),
    )
    .join("\n    ");
UTIL["java.util.Arrays"] = r`public final class Arrays {
    private Arrays() { }
    static native <T> T[] $like(T[] a, int n);
    static class $L<E> extends AbstractList<E> implements RandomAccess {
      final E[] a;
      $L(E[] a) { this.a = Objects.requireNonNull(a); }
      public int size() { return a.length; }
      public Object[] toArray() { Object[] r = new Object[a.length]; System.arraycopy(a, 0, r, 0, a.length); return r; }
      public E get(int i) { return a[i]; }
      public E set(int i, E e) { E o = a[i]; a[i] = e; return o; }
      public void sort(Comparator<? super E> c) { Arrays.sort(a, c); }
    }
    public static <T> List<T> asList(T... a) { return new $L<T>(a); }
    private static void $range(int n, int from, int to) {
      if (from > to) throw new IllegalArgumentException("fromIndex(" + from + ") > toIndex(" + to + ")");
      if (from < 0) throw new ArrayIndexOutOfBoundsException(from);
      if (to > n) throw new ArrayIndexOutOfBoundsException(to);
    }
    private static native void $psort(Object a, int from, int to);
    private static native boolean $nsort(Object[] a, int from, int to);
    ${each(
      (p) => `public static void sort(${p}[] a) { $psort(a, 0, a.length); }
    public static void sort(${p}[] a, int fromIndex, int toIndex) { $range(a.length, fromIndex, toIndex); $psort(a, fromIndex, toIndex); }`,
      "int long double char byte short float",
    )}
    public static void sort(Object[] a) { sort(a, 0, a.length, null); }
    public static void sort(Object[] a, int fromIndex, int toIndex) { sort(a, fromIndex, toIndex, null); }
    public static <T> void sort(T[] a, Comparator<? super T> c) { sort(a, 0, a.length, c); }
    public static <T> void sort(T[] a, int fromIndex, int toIndex, Comparator<? super T> c) {
      $range(a.length, fromIndex, toIndex);
      if (toIndex - fromIndex < 2) return;
      if (c == null || c == Collections.$NATURAL) { if ($nsort(a, fromIndex, toIndex)) return; if (toIndex - fromIndex < 32) { ComparableTimSort.sort(a, fromIndex, toIndex); return; } c = (Comparator<T>) (Comparator) Collections.$NATURAL; }
      if (toIndex - fromIndex < 32) { $small((Object[]) a, fromIndex, toIndex, (Comparator<Object>) (Comparator) c); return; }
      Object[] src = new Object[a.length];
      System.arraycopy(a, 0, src, 0, a.length);
      $merge(src, (Object[]) a, fromIndex, toIndex, (Comparator<Object>) (Comparator) c);
    }
    // Até 32 itens, na mesma ordem de comparações do JDK: quem imprime no comparador vê igual.
    private static void $small(Object[] a, int lo, int hi, Comparator<Object> c) {
      int runHi = lo + 1;
      if (c.compare(a[runHi++], a[lo]) < 0) {
        while (runHi < hi && c.compare(a[runHi], a[runHi - 1]) < 0) runHi++;
        for (int i = lo, j = runHi - 1; i < j; i++, j--) { Object t = a[i]; a[i] = a[j]; a[j] = t; }
      } else while (runHi < hi && c.compare(a[runHi], a[runHi - 1]) >= 0) runHi++;
      for (int start = runHi; start < hi; start++) {
        Object pivot = a[start];
        int left = lo, right = start;
        while (left < right) { int mid = (left + right) >>> 1; if (c.compare(pivot, a[mid]) < 0) right = mid; else left = mid + 1; }
        System.arraycopy(a, left, a, left + 1, start - left);
        a[left] = pivot;
      }
    }
    private static void $merge(Object[] src, Object[] dst, int lo, int hi, Comparator<Object> c) {
      if (hi - lo < 8) {
        for (int i = lo + 1; i < hi; i++) {
          Object x = dst[i];
          int j = i;
          while (j > lo && c.compare(dst[j - 1], x) > 0) { dst[j] = dst[j - 1]; j--; }
          dst[j] = x;
        }
        return;
      }
      int mid = (lo + hi) >>> 1;
      $merge(dst, src, lo, mid, c);
      $merge(dst, src, mid, hi, c);
      for (int i = lo, p = lo, q = mid; i < hi; i++) dst[i] = q >= hi || p < mid && c.compare(src[p], src[q]) <= 0 ? src[p++] : src[q++];
    }
    ${each(
      (p) => `public static int binarySearch(${p}[] a, ${p} key) {
      int lo = 0, hi = a.length - 1;
      while (lo <= hi) { int m = (lo + hi) >>> 1; if (a[m] < key) lo = m + 1; else if (a[m] > key) hi = m - 1; else return m; }
      return -(lo + 1);
    }`,
      "int long double char",
    )}
    public static int binarySearch(Object[] a, Object key) { return binarySearch(a, key, Collections.$NATURAL); }
    public static <T> int binarySearch(T[] a, T key, Comparator<? super T> c) {
      int lo = 0, hi = a.length - 1;
      while (lo <= hi) { int m = (lo + hi) >>> 1; int r = c.compare(a[m], key); if (r < 0) lo = m + 1; else if (r > 0) hi = m - 1; else return m; }
      return -(lo + 1);
    }
    ${each(
      (p, b) => `public static boolean equals(${p}[] a, ${p}[] a2) {
      if (a == a2) return true;
      if (a == null || a2 == null || a.length != a2.length) return false;
      for (int i = 0; i < a.length; i++) if (${p === "double" || p === "float" ? `${b}.compare(a[i], a2[i]) != 0` : "a[i] != a2[i]"}) return false;
      return true;
    }
    public static void fill(${p}[] a, ${p} val) { for (int i = 0; i < a.length; i++) a[i] = val; }
    public static void fill(${p}[] a, int fromIndex, int toIndex, ${p} val) { $range(a.length, fromIndex, toIndex); for (int i = fromIndex; i < toIndex; i++) a[i] = val; }
    public static ${p}[] copyOf(${p}[] original, int newLength) { ${p}[] c = new ${p}[newLength]; System.arraycopy(original, 0, c, 0, Math.min(original.length, newLength)); return c; }
    public static ${p}[] copyOfRange(${p}[] original, int from, int to) {
      if (from > to) throw new IllegalArgumentException(from + " > " + to);
      if (from < 0 || from > original.length) throw new ArrayIndexOutOfBoundsException("Array index out of range: " + from);
      ${p}[] c = new ${p}[to - from];
      System.arraycopy(original, from, c, 0, Math.min(original.length - from, to - from));
      return c;
    }
    public static int hashCode(${p}[] a) { if (a == null) return 0; int h = 1; for (${p} e : a) h = 31 * h + ${b}.hashCode(e); return h; }
    public static String toString(${p}[] a) {
      if (a == null) return "null";
      if (a.length == 0) return "[]";
      StringBuilder b = new StringBuilder("[").append(a[0]);
      for (int i = 1; i < a.length; i++) b.append(", ").append(a[i]);
      return b.append("]").toString();
    }`,
    )}
    public static boolean equals(Object[] a, Object[] a2) {
      if (a == a2) return true;
      if (a == null || a2 == null || a.length != a2.length) return false;
      for (int i = 0; i < a.length; i++) if (!Objects.equals(a[i], a2[i])) return false;
      return true;
    }
    public static void fill(Object[] a, Object val) { for (int i = 0; i < a.length; i++) a[i] = val; }
    public static void fill(Object[] a, int fromIndex, int toIndex, Object val) { $range(a.length, fromIndex, toIndex); for (int i = fromIndex; i < toIndex; i++) a[i] = val; }
    public static <T> T[] copyOf(T[] original, int newLength) { T[] c = $like(original, newLength); System.arraycopy(original, 0, c, 0, Math.min(original.length, newLength)); return c; }
    public static <T> T[] copyOfRange(T[] original, int from, int to) {
      if (from > to) throw new IllegalArgumentException(from + " > " + to);
      if (from < 0 || from > original.length) throw new ArrayIndexOutOfBoundsException("Array index out of range: " + from);
      T[] c = $like(original, to - from);
      System.arraycopy(original, from, c, 0, Math.min(original.length - from, to - from));
      return c;
    }
    public static int hashCode(Object[] a) { if (a == null) return 0; int h = 1; for (Object e : a) h = 31 * h + (e == null ? 0 : e.hashCode()); return h; }
    private static int $dh(Object e) {
      if (e instanceof Object[] o) return deepHashCode(o);
      ${each((p) => `if (e instanceof ${p}[] o) return hashCode(o);`)}
      return e == null ? 0 : e.hashCode();
    }
    public static int deepHashCode(Object[] a) { if (a == null) return 0; int h = 1; for (Object e : a) h = 31 * h + $dh(e); return h; }
    private static boolean $deq(Object x, Object y) {
      if (x == null) return y == null;
      if (x instanceof Object[] a && y instanceof Object[] b) return deepEquals(a, b);
      ${each((p) => `if (x instanceof ${p}[] a && y instanceof ${p}[] b) return equals(a, b);`)}
      return x.equals(y);
    }
    public static boolean deepEquals(Object[] a1, Object[] a2) {
      if (a1 == a2) return true;
      if (a1 == null || a2 == null || a1.length != a2.length) return false;
      for (int i = 0; i < a1.length; i++) if (a1[i] != a2[i] && !$deq(a1[i], a2[i])) return false;
      return true;
    }
    public static String toString(Object[] a) {
      if (a == null) return "null";
      if (a.length == 0) return "[]";
      StringBuilder b = new StringBuilder("[").append(String.valueOf(a[0]));
      for (int i = 1; i < a.length; i++) b.append(", ").append(String.valueOf(a[i]));
      return b.append("]").toString();
    }
    private static String $ds(Object e) {
      if (e instanceof Object[] o) return deepToString(o);
      ${each((p) => `if (e instanceof ${p}[] o) return toString(o);`)}
      return String.valueOf(e);
    }
    public static String deepToString(Object[] a) {
      if (a == null) return "null";
      if (a.length == 0) return "[]";
      StringBuilder b = new StringBuilder("[").append($ds(a[0]));
      for (int i = 1; i < a.length; i++) b.append(", ").append($ds(a[i]));
      return b.append("]").toString();
    }
    public static <T> void setAll(T[] array, IntFunction<? extends T> generator) { for (int i = 0; i < array.length; i++) array[i] = generator.apply(i); }
    public static void setAll(int[] array, IntUnaryOperator generator) { for (int i = 0; i < array.length; i++) array[i] = generator.applyAsInt(i); }
    public static void setAll(long[] array, IntToLongFunction generator) { for (int i = 0; i < array.length; i++) array[i] = generator.applyAsLong(i); }
    public static void setAll(double[] array, IntToDoubleFunction generator) { for (int i = 0; i < array.length; i++) array[i] = generator.applyAsDouble(i); }
    public static <T> Stream<T> stream(T[] array) { return new $L<T>(array).stream(); }
    public static <T> Stream<T> stream(T[] array, int startInclusive, int endExclusive) { $range(array.length, startInclusive, endExclusive); return new $L<T>(array).subList(startInclusive, endExclusive).stream(); }
    public static IntStream stream(int[] array) { return $IntPipe.$of(array, 0, array.length); }
    public static IntStream stream(int[] array, int startInclusive, int endExclusive) { $range(array.length, startInclusive, endExclusive); return $IntPipe.$of(array, startInclusive, endExclusive); }
    public static LongStream stream(long[] array) { return $LongPipe.$of(array, 0, array.length); }
    public static DoubleStream stream(double[] array) { return $DoublePipe.$of(array, 0, array.length); }
    public static DoubleStream stream(double[] array, int startInclusive, int endExclusive) { $range(array.length, startInclusive, endExclusive); return $DoublePipe.$of(array, startInclusive, endExclusive); }
    ${each(
      (
        p,
        box,
      ) => `public static int mismatch(${p}[] a, ${p}[] b) { int n = Math.min(a.length, b.length); for (int i = 0; i < n; i++) if (a[i] != b[i]) return i; return a.length == b.length ? -1 : n; }
    public static int compare(${p}[] a, ${p}[] b) { if (a == b) return 0; if (a == null || b == null) return a == null ? -1 : 1; int i = mismatch(a, b); return i >= 0 && i < Math.min(a.length, b.length) ? ${box}.compare(a[i], b[i]) : a.length - b.length; }`,
    )}
  }`;

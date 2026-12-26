// Gerado por `node scripts/java-jdk-index.mjs --grava` a partir do JDK 21. Não edite.
/** Classes públicas de cada pacote do JDK. */
export const KNOWN_PACKAGES: Record<string, string> = {
  "java.applet": "",
  "java.awt":
    "AWTError AWTEvent AWTEventMulticaster AWTException AWTKeyStroke AWTPermission ActiveEvent Adjustable AlphaComposite BasicStroke BorderLayout BufferCapabilities Button Canvas CardLayout Checkbox CheckboxGroup CheckboxMenuItem Choice Color Component ComponentOrientation Composite CompositeContext Container ContainerOrderFocusTraversalPolicy Cursor DefaultFocusTraversalPolicy DefaultKeyboardFocusManager Desktop Dialog Dimension DisplayMode Event EventQueue FileDialog FlowLayout FocusTraversalPolicy Font FontFormatException FontMetrics Frame GradientPaint Graphics Graphics2D GraphicsConfigTemplate GraphicsConfiguration GraphicsDevice GraphicsEnvironment GridBagConstraints GridBagLayout GridBagLayoutInfo GridLayout HeadlessException IllegalComponentStateException Image ImageCapabilities Insets ItemSelectable JobAttributes KeyEventDispatcher KeyEventPostProcessor KeyboardFocusManager Label LayoutManager LayoutManager2 LinearGradientPaint List MediaTracker Menu MenuBar MenuComponent MenuContainer MenuItem MenuShortcut MouseInfo MultipleGradientPaint PageAttributes Paint PaintContext Panel Point PointerInfo Polygon PopupMenu PrintGraphics PrintJob RadialGradientPaint Rectangle RenderingHints Robot ScrollPane ScrollPaneAdjustable Scrollbar SecondaryLoop Shape SplashScreen Stroke SystemColor SystemTray Taskbar TextArea TextComponent TextField TexturePaint Toolkit Transparency TrayIcon Window",
  "java.awt.color": "",
  "java.awt.desktop": "",
  "java.awt.dnd": "",
  "java.awt.event": "",
  "java.awt.font": "",
  "java.awt.geom": "",
  "java.awt.im": "",
  "java.awt.im.spi": "",
  "java.awt.image": "",
  "java.awt.image.renderable": "",
  "java.awt.print": "",
  "java.beans": "",
  "java.beans.beancontext": "",
  "java.io":
    "BufferedInputStream BufferedOutputStream BufferedReader BufferedWriter ByteArrayInputStream ByteArrayOutputStream CharArrayReader CharArrayWriter CharConversionException Closeable Console DataInput DataInputStream DataOutput DataOutputStream EOFException Externalizable File FileDescriptor FileFilter FileInputStream FileNotFoundException FileOutputStream FilePermission FileReader FileWriter FilenameFilter FilterInputStream FilterOutputStream FilterReader FilterWriter Flushable IOError IOException InputStream InputStreamReader InterruptedIOException InvalidClassException InvalidObjectException LineNumberInputStream LineNumberReader NotActiveException NotSerializableException ObjectInput ObjectInputFilter ObjectInputStream ObjectInputValidation ObjectOutput ObjectOutputStream ObjectStreamClass ObjectStreamConstants ObjectStreamException ObjectStreamField OptionalDataException OutputStream OutputStreamWriter PipedInputStream PipedOutputStream PipedReader PipedWriter PrintStream PrintWriter PushbackInputStream PushbackReader RandomAccessFile Reader SequenceInputStream Serial Serializable SerializablePermission StreamCorruptedException StreamTokenizer StringBufferInputStream StringReader StringWriter SyncFailedException UTFDataFormatException UncheckedIOException UnsupportedEncodingException WriteAbortedException Writer",
  "java.lang":
    "AbstractMethodError Appendable ArithmeticException ArrayIndexOutOfBoundsException ArrayStoreException AssertionError AutoCloseable Boolean BootstrapMethodError Byte CharSequence Character Class ClassCastException ClassCircularityError ClassFormatError ClassLoader ClassNotFoundException ClassValue CloneNotSupportedException Cloneable Comparable Deprecated Double Enum EnumConstantNotPresentException Error Exception ExceptionInInitializerError Float FunctionalInterface IllegalAccessError IllegalAccessException IllegalArgumentException IllegalCallerException IllegalMonitorStateException IllegalStateException IllegalThreadStateException IncompatibleClassChangeError IndexOutOfBoundsException InheritableThreadLocal InstantiationError InstantiationException Integer InternalError InterruptedException Iterable LayerInstantiationException LinkageError Long MatchException Math Module ModuleLayer NegativeArraySizeException NoClassDefFoundError NoSuchFieldError NoSuchFieldException NoSuchMethodError NoSuchMethodException NullPointerException Number NumberFormatException Object OutOfMemoryError Override Package Process ProcessBuilder ProcessHandle Readable Record ReflectiveOperationException Runnable Runtime RuntimeException RuntimePermission SafeVarargs ScopedValue SecurityException SecurityManager Short StackOverflowError StackTraceElement StackWalker StrictMath String StringBuffer StringBuilder StringIndexOutOfBoundsException StringTemplate SuppressWarnings System Thread ThreadDeath ThreadGroup ThreadLocal Throwable TypeNotPresentException UnknownError UnsatisfiedLinkError UnsupportedClassVersionError UnsupportedOperationException VerifyError VirtualMachineError Void WrongThreadException",
  "java.lang.annotation":
    "Annotation AnnotationFormatError AnnotationTypeMismatchException Documented ElementType IncompleteAnnotationException Inherited Native Repeatable Retention RetentionPolicy Target",
  "java.lang.constant":
    "ClassDesc Constable ConstantDesc ConstantDescs DirectMethodHandleDesc DynamicCallSiteDesc DynamicConstantDesc MethodHandleDesc MethodTypeDesc ModuleDesc PackageDesc",
  "java.lang.foreign":
    "AddressLayout Arena FunctionDescriptor GroupLayout Linker MemoryLayout MemorySegment PaddingLayout SegmentAllocator SequenceLayout StructLayout SymbolLookup UnionLayout ValueLayout",
  "java.lang.invoke":
    "CallSite ConstantBootstraps ConstantCallSite LambdaConversionException LambdaMetafactory MethodHandle MethodHandleInfo MethodHandleProxies MethodHandles MethodType MutableCallSite SerializedLambda StringConcatException StringConcatFactory SwitchPoint TypeDescriptor VarHandle VolatileCallSite WrongMethodTypeException",
  "java.lang.module":
    "Configuration FindException InvalidModuleDescriptorException ModuleDescriptor ModuleFinder ModuleReader ModuleReference ResolutionException ResolvedModule",
  "java.lang.ref": "Cleaner PhantomReference Reference ReferenceQueue SoftReference WeakReference",
  "java.lang.reflect":
    "AccessFlag AccessibleObject AnnotatedArrayType AnnotatedElement AnnotatedParameterizedType AnnotatedType AnnotatedTypeVariable AnnotatedWildcardType Array ClassFileFormatVersion Constructor Executable Field GenericArrayType GenericDeclaration GenericSignatureFormatError InaccessibleObjectException InvocationHandler InvocationTargetException MalformedParameterizedTypeException MalformedParametersException Member Method Modifier Parameter ParameterizedType Proxy RecordComponent ReflectPermission Type TypeVariable UndeclaredThrowableException WildcardType",
  "java.lang.runtime": "ObjectMethods SwitchBootstraps TemplateRuntime",
  "java.math": "BigDecimal BigInteger MathContext RoundingMode",
  "java.net":
    "Authenticator BindException CacheRequest CacheResponse ConnectException ContentHandler ContentHandlerFactory CookieHandler CookieManager CookiePolicy CookieStore DatagramPacket DatagramSocket DatagramSocketImpl DatagramSocketImplFactory FileNameMap HttpCookie HttpRetryException HttpURLConnection IDN Inet4Address Inet6Address InetAddress InetSocketAddress InterfaceAddress JarURLConnection MalformedURLException MulticastSocket NetPermission NetworkInterface NoRouteToHostException PasswordAuthentication PortUnreachableException ProtocolException ProtocolFamily Proxy ProxySelector ResponseCache SecureCacheResponse ServerSocket Socket SocketAddress SocketException SocketImpl SocketImplFactory SocketOption SocketOptions SocketPermission SocketTimeoutException StandardProtocolFamily StandardSocketOptions URI URISyntaxException URL URLClassLoader URLConnection URLDecoder URLEncoder URLPermission URLStreamHandler URLStreamHandlerFactory UnixDomainSocketAddress UnknownHostException UnknownServiceException",
  "java.net.http":
    "HttpClient HttpConnectTimeoutException HttpHeaders HttpRequest HttpResponse HttpTimeoutException WebSocket WebSocketHandshakeException",
  "java.net.spi": "InetAddressResolver InetAddressResolverProvider URLStreamHandlerProvider",
  "java.nio":
    "Buffer BufferOverflowException BufferUnderflowException ByteBuffer ByteOrder CharBuffer DoubleBuffer FloatBuffer IntBuffer InvalidMarkException LongBuffer MappedByteBuffer ReadOnlyBufferException ShortBuffer",
  "java.nio.channels":
    "AcceptPendingException AlreadyBoundException AlreadyConnectedException AsynchronousByteChannel AsynchronousChannel AsynchronousChannelGroup AsynchronousCloseException AsynchronousFileChannel AsynchronousServerSocketChannel AsynchronousSocketChannel ByteChannel CancelledKeyException Channel Channels ClosedByInterruptException ClosedChannelException ClosedSelectorException CompletionHandler ConnectionPendingException DatagramChannel FileChannel FileLock FileLockInterruptionException GatheringByteChannel IllegalBlockingModeException IllegalChannelGroupException IllegalSelectorException InterruptedByTimeoutException InterruptibleChannel MembershipKey MulticastChannel NetworkChannel NoConnectionPendingException NonReadableChannelException NonWritableChannelException NotYetBoundException NotYetConnectedException OverlappingFileLockException Pipe ReadPendingException ReadableByteChannel ScatteringByteChannel SeekableByteChannel SelectableChannel SelectionKey Selector ServerSocketChannel ShutdownChannelGroupException SocketChannel UnresolvedAddressException UnsupportedAddressTypeException WritableByteChannel WritePendingException",
  "java.nio.channels.spi":
    "AbstractInterruptibleChannel AbstractSelectableChannel AbstractSelectionKey AbstractSelector AsynchronousChannelProvider SelectorProvider",
  "java.nio.charset":
    "CharacterCodingException Charset CharsetDecoder CharsetEncoder CoderMalfunctionError CoderResult CodingErrorAction IllegalCharsetNameException MalformedInputException StandardCharsets UnmappableCharacterException UnsupportedCharsetException",
  "java.nio.charset.spi": "CharsetProvider",
  "java.nio.file":
    "AccessDeniedException AccessMode AtomicMoveNotSupportedException ClosedDirectoryStreamException ClosedFileSystemException ClosedWatchServiceException CopyOption DirectoryIteratorException DirectoryNotEmptyException DirectoryStream FileAlreadyExistsException FileStore FileSystem FileSystemAlreadyExistsException FileSystemException FileSystemLoopException FileSystemNotFoundException FileSystems FileVisitOption FileVisitResult FileVisitor Files InvalidPathException LinkOption LinkPermission NoSuchFileException NotDirectoryException NotLinkException OpenOption Path PathMatcher Paths ProviderMismatchException ProviderNotFoundException ReadOnlyFileSystemException SecureDirectoryStream SimpleFileVisitor StandardCopyOption StandardOpenOption StandardWatchEventKinds WatchEvent WatchKey WatchService Watchable",
  "java.nio.file.attribute":
    "AclEntry AclEntryFlag AclEntryPermission AclEntryType AclFileAttributeView AttributeView BasicFileAttributeView BasicFileAttributes DosFileAttributeView DosFileAttributes FileAttribute FileAttributeView FileOwnerAttributeView FileStoreAttributeView FileTime GroupPrincipal PosixFileAttributeView PosixFileAttributes PosixFilePermission PosixFilePermissions UserDefinedFileAttributeView UserPrincipal UserPrincipalLookupService UserPrincipalNotFoundException",
  "java.nio.file.spi": "FileSystemProvider FileTypeDetector",
  "java.security":
    "AccessControlContext AccessControlException AccessController AlgorithmConstraints AlgorithmParameterGenerator AlgorithmParameterGeneratorSpi AlgorithmParameters AlgorithmParametersSpi AllPermission AuthProvider BasicPermission Certificate CodeSigner CodeSource CryptoPrimitive DigestException DigestInputStream DigestOutputStream DomainCombiner DomainLoadStoreParameter DrbgParameters GeneralSecurityException Guard GuardedObject Identity IdentityScope InvalidAlgorithmParameterException InvalidKeyException InvalidParameterException Key KeyException KeyFactory KeyFactorySpi KeyManagementException KeyPair KeyPairGenerator KeyPairGeneratorSpi KeyRep KeyStore KeyStoreException KeyStoreSpi MessageDigest MessageDigestSpi NoSuchAlgorithmException NoSuchProviderException PKCS12Attribute Permission PermissionCollection Permissions Policy PolicySpi Principal PrivateKey PrivilegedAction PrivilegedActionException PrivilegedExceptionAction ProtectionDomain Provider ProviderException PublicKey SecureClassLoader SecureRandom SecureRandomParameters SecureRandomSpi Security SecurityPermission Signature SignatureException SignatureSpi SignedObject Signer Timestamp URIParameter UnrecoverableEntryException UnrecoverableKeyException UnresolvedPermission",
  "java.security.cert":
    "CRL CRLException CRLReason CRLSelector CertPath CertPathBuilder CertPathBuilderException CertPathBuilderResult CertPathBuilderSpi CertPathChecker CertPathParameters CertPathValidator CertPathValidatorException CertPathValidatorResult CertPathValidatorSpi CertSelector CertStore CertStoreException CertStoreParameters CertStoreSpi Certificate CertificateEncodingException CertificateException CertificateExpiredException CertificateFactory CertificateFactorySpi CertificateNotYetValidException CertificateParsingException CertificateRevokedException CollectionCertStoreParameters Extension LDAPCertStoreParameters PKIXBuilderParameters PKIXCertPathBuilderResult PKIXCertPathChecker PKIXCertPathValidatorResult PKIXParameters PKIXReason PKIXRevocationChecker PolicyNode PolicyQualifierInfo TrustAnchor URICertStoreParameters X509CRL X509CRLEntry X509CRLSelector X509CertSelector X509Certificate X509Extension",
  "java.security.interfaces":
    "DSAKey DSAKeyPairGenerator DSAParams DSAPrivateKey DSAPublicKey ECKey ECPrivateKey ECPublicKey EdECKey EdECPrivateKey EdECPublicKey RSAKey RSAMultiPrimePrivateCrtKey RSAPrivateCrtKey RSAPrivateKey RSAPublicKey XECKey XECPrivateKey XECPublicKey",
  "java.security.spec":
    "AlgorithmParameterSpec DSAGenParameterSpec DSAParameterSpec DSAPrivateKeySpec DSAPublicKeySpec ECField ECFieldF2m ECFieldFp ECGenParameterSpec ECParameterSpec ECPoint ECPrivateKeySpec ECPublicKeySpec EdDSAParameterSpec EdECPoint EdECPrivateKeySpec EdECPublicKeySpec EllipticCurve EncodedKeySpec InvalidKeySpecException InvalidParameterSpecException KeySpec MGF1ParameterSpec NamedParameterSpec PKCS8EncodedKeySpec PSSParameterSpec RSAKeyGenParameterSpec RSAMultiPrimePrivateCrtKeySpec RSAOtherPrimeInfo RSAPrivateCrtKeySpec RSAPrivateKeySpec RSAPublicKeySpec X509EncodedKeySpec XECPrivateKeySpec XECPublicKeySpec",
  "java.sql":
    "Array BatchUpdateException Blob CallableStatement ClientInfoStatus Clob Connection ConnectionBuilder DataTruncation DatabaseMetaData Date Driver DriverAction DriverManager DriverPropertyInfo JDBCType NClob ParameterMetaData PreparedStatement PseudoColumnUsage Ref ResultSet ResultSetMetaData RowId RowIdLifetime SQLClientInfoException SQLData SQLDataException SQLException SQLFeatureNotSupportedException SQLInput SQLIntegrityConstraintViolationException SQLInvalidAuthorizationSpecException SQLNonTransientConnectionException SQLNonTransientException SQLOutput SQLPermission SQLRecoverableException SQLSyntaxErrorException SQLTimeoutException SQLTransactionRollbackException SQLTransientConnectionException SQLTransientException SQLType SQLWarning SQLXML Savepoint ShardingKey ShardingKeyBuilder Statement Struct Time Timestamp Types Wrapper",
  "java.text":
    "Annotation AttributedCharacterIterator AttributedString Bidi BreakIterator CharacterIterator ChoiceFormat CollationElementIterator CollationKey Collator CompactNumberFormat DateFormat DateFormatSymbols DecimalFormat DecimalFormatSymbols FieldPosition Format MessageFormat Normalizer NumberFormat ParseException ParsePosition RuleBasedCollator SimpleDateFormat StringCharacterIterator",
  "java.text.spi":
    "BreakIteratorProvider CollatorProvider DateFormatProvider DateFormatSymbolsProvider DecimalFormatSymbolsProvider NumberFormatProvider",
  "java.time":
    "Clock DateTimeException DayOfWeek Duration Instant InstantSource LocalDate LocalDateTime LocalTime Month MonthDay OffsetDateTime OffsetTime Period Year YearMonth ZoneId ZoneOffset ZonedDateTime",
  "java.time.chrono":
    "AbstractChronology ChronoLocalDate ChronoLocalDateTime ChronoPeriod ChronoZonedDateTime Chronology Era HijrahChronology HijrahDate HijrahEra IsoChronology IsoEra JapaneseChronology JapaneseDate JapaneseEra MinguoChronology MinguoDate MinguoEra ThaiBuddhistChronology ThaiBuddhistDate ThaiBuddhistEra",
  "java.time.format":
    "DateTimeFormatter DateTimeFormatterBuilder DateTimeParseException DecimalStyle FormatStyle ResolverStyle SignStyle TextStyle",
  "java.time.temporal":
    "ChronoField ChronoUnit IsoFields JulianFields Temporal TemporalAccessor TemporalAdjuster TemporalAdjusters TemporalAmount TemporalField TemporalQueries TemporalQuery TemporalUnit UnsupportedTemporalTypeException ValueRange WeekFields",
  "java.time.zone":
    "ZoneOffsetTransition ZoneOffsetTransitionRule ZoneRules ZoneRulesException ZoneRulesProvider",
  "java.util":
    "AbstractCollection AbstractList AbstractMap AbstractQueue AbstractSequentialList AbstractSet ArrayDeque ArrayList Arrays Base64 BitSet Calendar Collection Collections Comparator ConcurrentModificationException Currency Date Deque Dictionary DoubleSummaryStatistics DuplicateFormatFlagsException EmptyStackException EnumMap EnumSet Enumeration EventListener EventListenerProxy EventObject FormatFlagsConversionMismatchException FormatProcessor Formattable FormattableFlags Formatter FormatterClosedException GregorianCalendar HashMap HashSet Hashtable HexFormat IdentityHashMap IllegalFormatCodePointException IllegalFormatConversionException IllegalFormatException IllegalFormatFlagsException IllegalFormatPrecisionException IllegalFormatWidthException IllformedLocaleException InputMismatchException IntSummaryStatistics InvalidPropertiesFormatException Iterator LinkedHashMap LinkedHashSet LinkedList List ListIterator ListResourceBundle Locale LongSummaryStatistics Map MissingFormatArgumentException MissingFormatWidthException MissingResourceException NavigableMap NavigableSet NoSuchElementException Objects Observable Observer Optional OptionalDouble OptionalInt OptionalLong PrimitiveIterator PriorityQueue Properties PropertyPermission PropertyResourceBundle Queue Random RandomAccess ResourceBundle Scanner SequencedCollection SequencedMap SequencedSet ServiceConfigurationError ServiceLoader Set SimpleTimeZone SortedMap SortedSet Spliterator Spliterators SplittableRandom Stack StringJoiner StringTokenizer TimeZone Timer TimerTask TooManyListenersException TreeMap TreeSet UUID UnknownFormatConversionException UnknownFormatFlagsException Vector WeakHashMap",
  "java.util.concurrent":
    "AbstractExecutorService ArrayBlockingQueue BlockingDeque BlockingQueue BrokenBarrierException Callable CancellationException CompletableFuture CompletionException CompletionService CompletionStage ConcurrentHashMap ConcurrentLinkedDeque ConcurrentLinkedQueue ConcurrentMap ConcurrentNavigableMap ConcurrentSkipListMap ConcurrentSkipListSet CopyOnWriteArrayList CopyOnWriteArraySet CountDownLatch CountedCompleter CyclicBarrier DelayQueue Delayed Exchanger ExecutionException Executor ExecutorCompletionService ExecutorService Executors Flow ForkJoinPool ForkJoinTask ForkJoinWorkerThread Future FutureTask LinkedBlockingDeque LinkedBlockingQueue LinkedTransferQueue Phaser PriorityBlockingQueue RecursiveAction RecursiveTask RejectedExecutionException RejectedExecutionHandler RunnableFuture RunnableScheduledFuture ScheduledExecutorService ScheduledFuture ScheduledThreadPoolExecutor Semaphore StructureViolationException StructuredTaskScope SubmissionPublisher SynchronousQueue ThreadFactory ThreadLocalRandom ThreadPoolExecutor TimeUnit TimeoutException TransferQueue",
  "java.util.concurrent.atomic":
    "AtomicBoolean AtomicInteger AtomicIntegerArray AtomicIntegerFieldUpdater AtomicLong AtomicLongArray AtomicLongFieldUpdater AtomicMarkableReference AtomicReference AtomicReferenceArray AtomicReferenceFieldUpdater AtomicStampedReference DoubleAccumulator DoubleAdder LongAccumulator LongAdder",
  "java.util.concurrent.locks":
    "AbstractOwnableSynchronizer AbstractQueuedLongSynchronizer AbstractQueuedSynchronizer Condition Lock LockSupport ReadWriteLock ReentrantLock ReentrantReadWriteLock StampedLock",
  "java.util.function":
    "BiConsumer BiFunction BiPredicate BinaryOperator BooleanSupplier Consumer DoubleBinaryOperator DoubleConsumer DoubleFunction DoublePredicate DoubleSupplier DoubleToIntFunction DoubleToLongFunction DoubleUnaryOperator Function IntBinaryOperator IntConsumer IntFunction IntPredicate IntSupplier IntToDoubleFunction IntToLongFunction IntUnaryOperator LongBinaryOperator LongConsumer LongFunction LongPredicate LongSupplier LongToDoubleFunction LongToIntFunction LongUnaryOperator ObjDoubleConsumer ObjIntConsumer ObjLongConsumer Predicate Supplier ToDoubleBiFunction ToDoubleFunction ToIntBiFunction ToIntFunction ToLongBiFunction ToLongFunction UnaryOperator",
  "java.util.jar":
    "Attributes JarEntry JarException JarFile JarInputStream JarOutputStream Manifest",
  "java.util.logging":
    "ConsoleHandler ErrorManager FileHandler Filter Formatter Handler Level LogManager LogRecord Logger LoggingMXBean LoggingPermission MemoryHandler SimpleFormatter SocketHandler StreamHandler XMLFormatter",
  "java.util.random": "RandomGenerator RandomGeneratorFactory",
  "java.util.regex": "MatchResult Matcher Pattern PatternSyntaxException",
  "java.util.spi":
    "AbstractResourceBundleProvider CalendarDataProvider CalendarNameProvider CurrencyNameProvider LocaleNameProvider LocaleServiceProvider ResourceBundleControlProvider ResourceBundleProvider TimeZoneNameProvider ToolProvider",
  "java.util.stream":
    "BaseStream Collector Collectors DoubleStream IntStream LongStream Stream StreamSupport",
  "java.util.zip":
    "Adler32 CRC32 CRC32C CheckedInputStream CheckedOutputStream Checksum DataFormatException Deflater DeflaterInputStream DeflaterOutputStream GZIPInputStream GZIPOutputStream Inflater InflaterInputStream InflaterOutputStream ZipEntry ZipError ZipException ZipFile ZipInputStream ZipOutputStream",
  "javax.accessibility": "",
  "javax.annotation.processing":
    "AbstractProcessor Completion Completions Filer FilerException Generated Messager ProcessingEnvironment Processor RoundEnvironment SupportedAnnotationTypes SupportedOptions SupportedSourceVersion",
  "javax.crypto":
    "AEADBadTagException BadPaddingException Cipher CipherInputStream CipherOutputStream CipherSpi DecapsulateException EncryptedPrivateKeyInfo ExemptionMechanism ExemptionMechanismException ExemptionMechanismSpi IllegalBlockSizeException KEM KEMSpi KeyAgreement KeyAgreementSpi KeyGenerator KeyGeneratorSpi Mac MacSpi NoSuchPaddingException NullCipher SealedObject SecretKey SecretKeyFactory SecretKeyFactorySpi ShortBufferException",
  "javax.crypto.interfaces": "DHKey DHPrivateKey DHPublicKey PBEKey",
  "javax.crypto.spec":
    "ChaCha20ParameterSpec DESKeySpec DESedeKeySpec DHGenParameterSpec DHParameterSpec DHPrivateKeySpec DHPublicKeySpec GCMParameterSpec IvParameterSpec OAEPParameterSpec PBEKeySpec PBEParameterSpec PSource RC2ParameterSpec RC5ParameterSpec SecretKeySpec",
  "javax.imageio": "",
  "javax.imageio.event": "",
  "javax.imageio.metadata": "",
  "javax.imageio.plugins.bmp": "",
  "javax.imageio.plugins.jpeg": "",
  "javax.imageio.plugins.tiff": "",
  "javax.imageio.spi": "",
  "javax.imageio.stream": "",
  "javax.lang.model": "AnnotatedConstruct SourceVersion UnknownEntityException",
  "javax.lang.model.element":
    "AnnotationMirror AnnotationValue AnnotationValueVisitor Element ElementKind ElementVisitor ExecutableElement Modifier ModuleElement Name NestingKind PackageElement Parameterizable QualifiedNameable RecordComponentElement TypeElement TypeParameterElement UnknownAnnotationValueException UnknownDirectiveException UnknownElementException VariableElement",
  "javax.lang.model.type":
    "ArrayType DeclaredType ErrorType ExecutableType IntersectionType MirroredTypeException MirroredTypesException NoType NullType PrimitiveType ReferenceType TypeKind TypeMirror TypeVariable TypeVisitor UnionType UnknownTypeException WildcardType",
  "javax.lang.model.util":
    "AbstractAnnotationValueVisitor14 AbstractAnnotationValueVisitor6 AbstractAnnotationValueVisitor7 AbstractAnnotationValueVisitor8 AbstractAnnotationValueVisitor9 AbstractElementVisitor14 AbstractElementVisitor6 AbstractElementVisitor7 AbstractElementVisitor8 AbstractElementVisitor9 AbstractTypeVisitor14 AbstractTypeVisitor6 AbstractTypeVisitor7 AbstractTypeVisitor8 AbstractTypeVisitor9 ElementFilter ElementKindVisitor14 ElementKindVisitor6 ElementKindVisitor7 ElementKindVisitor8 ElementKindVisitor9 ElementScanner14 ElementScanner6 ElementScanner7 ElementScanner8 ElementScanner9 Elements SimpleAnnotationValueVisitor14 SimpleAnnotationValueVisitor6 SimpleAnnotationValueVisitor7 SimpleAnnotationValueVisitor8 SimpleAnnotationValueVisitor9 SimpleElementVisitor14 SimpleElementVisitor6 SimpleElementVisitor7 SimpleElementVisitor8 SimpleElementVisitor9 SimpleTypeVisitor14 SimpleTypeVisitor6 SimpleTypeVisitor7 SimpleTypeVisitor8 SimpleTypeVisitor9 TypeKindVisitor14 TypeKindVisitor6 TypeKindVisitor7 TypeKindVisitor8 TypeKindVisitor9 Types",
  "javax.net": "ServerSocketFactory SocketFactory",
  "javax.net.ssl":
    "CertPathTrustManagerParameters ExtendedSSLSession HandshakeCompletedEvent HandshakeCompletedListener HostnameVerifier HttpsURLConnection KeyManager KeyManagerFactory KeyManagerFactorySpi KeyStoreBuilderParameters ManagerFactoryParameters SNIHostName SNIMatcher SNIServerName SSLContext SSLContextSpi SSLEngine SSLEngineResult SSLException SSLHandshakeException SSLKeyException SSLParameters SSLPeerUnverifiedException SSLPermission SSLProtocolException SSLServerSocket SSLServerSocketFactory SSLSession SSLSessionBindingEvent SSLSessionBindingListener SSLSessionContext SSLSocket SSLSocketFactory StandardConstants TrustManager TrustManagerFactory TrustManagerFactorySpi X509ExtendedKeyManager X509ExtendedTrustManager X509KeyManager X509TrustManager",
  "javax.print": "",
  "javax.print.attribute": "",
  "javax.print.attribute.standard": "",
  "javax.print.event": "",
  "javax.security.auth":
    "AuthPermission DestroyFailedException Destroyable PrivateCredentialPermission RefreshFailedException Refreshable Subject SubjectDomainCombiner",
  "javax.security.auth.callback":
    "Callback CallbackHandler ChoiceCallback ConfirmationCallback LanguageCallback NameCallback PasswordCallback TextInputCallback TextOutputCallback UnsupportedCallbackException",
  "javax.security.auth.login":
    "AccountException AccountExpiredException AccountLockedException AccountNotFoundException AppConfigurationEntry Configuration ConfigurationSpi CredentialException CredentialExpiredException CredentialNotFoundException FailedLoginException LoginContext LoginException",
  "javax.security.auth.spi": "LoginModule",
  "javax.security.auth.x500": "X500Principal X500PrivateCredential",
  "javax.security.cert":
    "Certificate CertificateEncodingException CertificateException CertificateExpiredException CertificateNotYetValidException CertificateParsingException X509Certificate",
  "javax.sound.midi": "",
  "javax.sound.midi.spi": "",
  "javax.sound.sampled": "",
  "javax.sound.sampled.spi": "",
  "javax.sql":
    "CommonDataSource ConnectionEvent ConnectionEventListener ConnectionPoolDataSource DataSource PooledConnection PooledConnectionBuilder RowSet RowSetEvent RowSetInternal RowSetListener RowSetMetaData RowSetReader RowSetWriter StatementEvent StatementEventListener XAConnection XAConnectionBuilder XADataSource",
  "javax.swing":
    "AbstractAction AbstractButton AbstractCellEditor AbstractListModel AbstractSpinnerModel Action ActionMap BorderFactory BoundedRangeModel Box BoxLayout ButtonGroup ButtonModel CellEditor CellRendererPane ComboBoxEditor ComboBoxModel ComponentInputMap DebugGraphics DefaultBoundedRangeModel DefaultButtonModel DefaultCellEditor DefaultComboBoxModel DefaultDesktopManager DefaultFocusManager DefaultListCellRenderer DefaultListModel DefaultListSelectionModel DefaultRowSorter DefaultSingleSelectionModel DesktopManager DropMode FocusManager GrayFilter GroupLayout Icon ImageIcon InputMap InputVerifier InternalFrameFocusTraversalPolicy JApplet JButton JCheckBox JCheckBoxMenuItem JColorChooser JComboBox JComponent JDesktopPane JDialog JEditorPane JFileChooser JFormattedTextField JFrame JInternalFrame JLabel JLayer JLayeredPane JList JMenu JMenuBar JMenuItem JOptionPane JPanel JPasswordField JPopupMenu JProgressBar JRadioButton JRadioButtonMenuItem JRootPane JScrollBar JScrollPane JSeparator JSlider JSpinner JSplitPane JTabbedPane JTable JTextArea JTextField JTextPane JToggleButton JToolBar JToolTip JTree JViewport JWindow KeyStroke LayoutFocusTraversalPolicy LayoutStyle ListCellRenderer ListModel ListSelectionModel LookAndFeel MenuElement MenuSelectionManager MutableComboBoxModel OverlayLayout Painter Popup PopupFactory ProgressMonitor ProgressMonitorInputStream Renderer RepaintManager RootPaneContainer RowFilter RowSorter ScrollPaneConstants ScrollPaneLayout Scrollable SingleSelectionModel SizeRequirements SizeSequence SortOrder SortingFocusTraversalPolicy SpinnerDateModel SpinnerListModel SpinnerModel SpinnerNumberModel Spring SpringLayout SwingConstants SwingContainer SwingUtilities SwingWorker Timer ToolTipManager TransferHandler UIClientPropertyKey UIDefaults UIManager UnsupportedLookAndFeelException ViewportLayout WindowConstants",
  "javax.swing.border": "",
  "javax.swing.colorchooser": "",
  "javax.swing.event": "",
  "javax.swing.filechooser": "",
  "javax.swing.plaf": "",
  "javax.swing.plaf.basic": "",
  "javax.swing.plaf.metal": "",
  "javax.swing.plaf.multi": "",
  "javax.swing.plaf.nimbus": "",
  "javax.swing.plaf.synth": "",
  "javax.swing.table": "",
  "javax.swing.text": "",
  "javax.swing.text.html": "",
  "javax.swing.text.html.parser": "",
  "javax.swing.text.rtf": "",
  "javax.swing.tree": "",
  "javax.swing.undo": "",
  "javax.tools":
    "Diagnostic DiagnosticCollector DiagnosticListener DocumentationTool FileObject ForwardingFileObject ForwardingJavaFileManager ForwardingJavaFileObject JavaCompiler JavaFileManager JavaFileObject OptionChecker SimpleJavaFileObject StandardJavaFileManager StandardLocation Tool ToolProvider",
  "javax.xml": "XMLConstants",
  "javax.xml.catalog": "Catalog CatalogException CatalogFeatures CatalogManager CatalogResolver",
  "javax.xml.datatype":
    "DatatypeConfigurationException DatatypeConstants DatatypeFactory Duration XMLGregorianCalendar",
  "javax.xml.namespace": "NamespaceContext QName",
  "javax.xml.parsers":
    "DocumentBuilder DocumentBuilderFactory FactoryConfigurationError ParserConfigurationException SAXParser SAXParserFactory",
  "javax.xml.stream":
    "EventFilter FactoryConfigurationError Location StreamFilter XMLEventFactory XMLEventReader XMLEventWriter XMLInputFactory XMLOutputFactory XMLReporter XMLResolver XMLStreamConstants XMLStreamException XMLStreamReader XMLStreamWriter",
  "javax.xml.stream.events":
    "Attribute Characters Comment DTD EndDocument EndElement EntityDeclaration EntityReference Namespace NotationDeclaration ProcessingInstruction StartDocument StartElement XMLEvent",
  "javax.xml.stream.util":
    "EventReaderDelegate StreamReaderDelegate XMLEventAllocator XMLEventConsumer",
  "javax.xml.transform":
    "ErrorListener OutputKeys Result Source SourceLocator Templates Transformer TransformerConfigurationException TransformerException TransformerFactory TransformerFactoryConfigurationError URIResolver",
  "javax.xml.transform.dom": "DOMLocator DOMResult DOMSource",
  "javax.xml.transform.sax":
    "SAXResult SAXSource SAXTransformerFactory TemplatesHandler TransformerHandler",
  "javax.xml.transform.stax": "StAXResult StAXSource",
  "javax.xml.transform.stream": "StreamResult StreamSource",
  "javax.xml.validation":
    "Schema SchemaFactory SchemaFactoryConfigurationError SchemaFactoryLoader TypeInfoProvider Validator ValidatorHandler",
  "javax.xml.xpath":
    "XPath XPathConstants XPathEvaluationResult XPathException XPathExpression XPathExpressionException XPathFactory XPathFactoryConfigurationException XPathFunction XPathFunctionException XPathFunctionResolver XPathNodes XPathVariableResolver",
  "org.w3c.dom":
    "Attr CDATASection CharacterData Comment DOMConfiguration DOMError DOMErrorHandler DOMException DOMImplementation DOMImplementationList DOMImplementationSource DOMLocator DOMStringList Document DocumentFragment DocumentType Element ElementTraversal Entity EntityReference NameList NamedNodeMap Node NodeList Notation ProcessingInstruction Text TypeInfo UserDataHandler",
  "org.w3c.dom.bootstrap": "DOMImplementationRegistry",
  "org.w3c.dom.events":
    "DocumentEvent Event EventException EventListener EventTarget MouseEvent MutationEvent UIEvent",
  "org.w3c.dom.ls":
    "DOMImplementationLS LSException LSInput LSLoadEvent LSOutput LSParser LSParserFilter LSProgressEvent LSResourceResolver LSSerializer LSSerializerFilter",
  "org.w3c.dom.ranges": "DocumentRange Range RangeException",
  "org.w3c.dom.traversal": "DocumentTraversal NodeFilter NodeIterator TreeWalker",
  "org.w3c.dom.views": "AbstractView DocumentView",
  "org.xml.sax":
    "AttributeList Attributes ContentHandler DTDHandler DocumentHandler EntityResolver ErrorHandler HandlerBase InputSource Locator Parser SAXException SAXNotRecognizedException SAXNotSupportedException SAXParseException XMLFilter XMLReader",
  "org.xml.sax.ext":
    "Attributes2 Attributes2Impl DeclHandler DefaultHandler2 EntityResolver2 LexicalHandler Locator2 Locator2Impl",
  "org.xml.sax.helpers":
    "AttributeListImpl AttributesImpl DefaultHandler LocatorImpl NamespaceSupport ParserAdapter ParserFactory XMLFilterImpl XMLReaderAdapter XMLReaderFactory",
};
/** Métodos (`nome/quantos argumentos`) que o JDK tem e a biblioteca do motor não. */
export const MISSING: Record<string, string> = {
  "java.io.BufferedReader": "mark/1 markSupported/0 new/2 read/3 reset/0 skip/1",
  "java.io.InputStream":
    "available/0 mark/1 markSupported/0 nullInputStream/0 read/1 read/3 readAllBytes/0 readNBytes/1 readNBytes/3 reset/0 skip/1 skipNBytes/1 transferTo/1",
  "java.io.InputStreamReader": "getEncoding/0 new/2 read/1 read/3 ready/0",
  "java.io.PrintStream":
    "append/1 append/3 charset/0 checkError/0 clearError/0 new/1 new/2 new/3 nullOutputStream/0 setError/0 write/1 write/3 writeBytes/1",
  "java.io.Reader":
    "mark/1 markSupported/0 new/0 new/1 nullReader/0 read/1 read/3 ready/0 reset/0 skip/1 transferTo/1",
  "java.io.StringReader": "mark/1 markSupported/0 read/3 ready/0 reset/0 skip/1",
  "java.lang.Appendable": "append/1 append/3",
  "java.lang.Boolean": "describeConstable/0 getBoolean/1",
  "java.lang.Byte":
    "compareUnsigned/2 decode/1 describeConstable/0 parseByte/2 toUnsignedLong/1 valueOf/2",
  "java.lang.CharSequence": "codePoints/0",
  "java.lang.Character":
    "charCount/1 codePointAt/2 codePointAt/3 codePointBefore/2 codePointBefore/3 codePointCount/3 codePointOf/1 describeConstable/0 getDirectionality/1 getName/1 getType/1 highSurrogate/1 isBmpCodePoint/1 isDefined/1 isEmoji/1 isEmojiComponent/1 isEmojiModifier/1 isEmojiModifierBase/1 isEmojiPresentation/1 isExtendedPictographic/1 isHighSurrogate/1 isISOControl/1 isIdentifierIgnorable/1 isIdeographic/1 isJavaIdentifierPart/1 isJavaIdentifierStart/1 isJavaLetter/1 isJavaLetterOrDigit/1 isLowSurrogate/1 isMirrored/1 isSpace/1 isSupplementaryCodePoint/1 isSurrogate/1 isSurrogatePair/2 isTitleCase/1 isUnicodeIdentifierPart/1 isUnicodeIdentifierStart/1 isValidCodePoint/1 lowSurrogate/1 offsetByCodePoints/3 offsetByCodePoints/5 reverseBytes/1 toChars/3 toCodePoint/2 toTitleCase/1",
  "java.lang.Class":
    "accessFlags/0 arrayType/0 asSubclass/1 componentType/0 describeConstable/0 descriptorString/0 desiredAssertionStatus/0 forName/1 forName/2 forName/3 getAnnotatedInterfaces/0 getAnnotatedSuperclass/0 getAnnotation/1 getAnnotations/0 getAnnotationsByType/1 getClassLoader/0 getClasses/0 getComponentType/0 getConstructor/1+ getConstructors/0 getDeclaredAnnotation/1 getDeclaredAnnotations/0 getDeclaredAnnotationsByType/1 getDeclaredClasses/0 getDeclaredConstructor/1+ getDeclaredConstructors/0 getDeclaredField/1 getDeclaredFields/0 getDeclaredMethod/2+ getDeclaredMethods/0 getDeclaringClass/0 getEnclosingClass/0 getEnclosingConstructor/0 getEnclosingMethod/0 getField/1 getFields/0 getGenericInterfaces/0 getGenericSuperclass/0 getInterfaces/0 getMethod/2+ getMethods/0 getModifiers/0 getModule/0 getNestHost/0 getNestMembers/0 getPackage/0 getPermittedSubclasses/0 getProtectionDomain/0 getRecordComponents/0 getResource/1 getResourceAsStream/1 getSigners/0 getTypeParameters/0 isAnnotation/0 isAnnotationPresent/1 isAnonymousClass/0 isAssignableFrom/1 isHidden/0 isLocalClass/0 isMemberClass/0 isNestmateOf/1 isSealed/0 isSynthetic/0 isUnnamedClass/0 newInstance/0 toGenericString/0",
  "java.lang.ClassNotFoundException": "getException/0",
  "java.lang.Double":
    "describeConstable/0 doubleToRawLongBits/1 resolveConstantDesc/1 toHexString/1",
  "java.lang.Enum": "describeConstable/0 finalize/0 new/2",
  "java.lang.Error": "new/4",
  "java.lang.Float":
    "describeConstable/0 float16ToFloat/1 floatToFloat16/1 floatToRawIntBits/1 intBitsToFloat/1 new/1 resolveConstantDesc/1 toHexString/1",
  "java.lang.Integer":
    "compress/2 describeConstable/0 expand/2 getInteger/1 getInteger/2 parseInt/4 parseUnsignedInt/1 parseUnsignedInt/2 parseUnsignedInt/4 resolveConstantDesc/1 toUnsignedString/2",
  "java.lang.Iterable": "spliterator/0",
  "java.lang.Long":
    "compareUnsigned/2 compress/2 decode/1 describeConstable/0 divideUnsigned/2 expand/2 getLong/1 getLong/2 highestOneBit/1 lowestOneBit/1 parseLong/4 parseUnsignedLong/1 parseUnsignedLong/2 parseUnsignedLong/4 remainderUnsigned/2 resolveConstantDesc/1 reverse/1 reverseBytes/1 rotateLeft/2 rotateRight/2 toUnsignedString/1 toUnsignedString/2 valueOf/2",
  "java.lang.Math":
    "IEEEremainder/2 ceilDiv/2 ceilDivExact/2 ceilMod/2 copySign/2 divideExact/2 floorDivExact/2 fma/3 getExponent/1 multiplyHigh/2 nextAfter/2 nextDown/1 nextUp/1 scalb/2 ulp/1 unsignedMultiplyHigh/2",
  "java.lang.Object": "finalize/0 notify/0 notifyAll/0 wait/0 wait/1 wait/2",
  "java.lang.Short":
    "compareUnsigned/2 decode/1 describeConstable/0 parseShort/2 reverseBytes/1 toUnsignedInt/1 toUnsignedLong/1 valueOf/2",
  "java.lang.StackTraceElement":
    "getClassLoaderName/0 getModuleName/0 getModuleVersion/0 isNativeMethod/0 new/4 new/7",
  "java.lang.String":
    "codePointBefore/1 contentEquals/1 describeConstable/0 getBytes/1 getBytes/4 getChars/4 indexOf/3 new/1 new/2 new/3 new/4 offsetByCodePoints/2 resolveConstantDesc/1 splitWithDelimiters/2",
  "java.lang.StringBuffer":
    "append/1 append/3 codePointAt/1 codePointBefore/1 codePointCount/2 getChars/4 insert/4 lastIndexOf/2 offsetByCodePoints/2 repeat/2",
  "java.lang.StringBuilder":
    "append/1 append/3 codePointAt/1 codePointBefore/1 codePointCount/2 getChars/4 insert/4 lastIndexOf/2 offsetByCodePoints/2 repeat/2",
  "java.lang.System":
    "clearProperty/1 console/0 getLogger/1 getLogger/2 getProperties/0 getProperty/1 getProperty/2 getSecurityManager/0 getenv/0 getenv/1 inheritedChannel/0 load/1 loadLibrary/1 mapLibraryName/1 runFinalization/0 setErr/1 setIn/1 setOut/1 setProperties/1 setProperty/2 setSecurityManager/1",
  "java.lang.Throwable": "printStackTrace/1 setStackTrace/1",
  "java.math.BigDecimal":
    "abs/1 byteValueExact/0 divide/2 divide/3 divideAndRemainder/2 divideToIntegralValue/2 negate/1 new/1 new/2 new/3 new/4 plus/1 remainder/2 setScale/2 shortValueExact/0 sqrt/1 toBigIntegerExact/0 toEngineeringString/0 ulp/0",
  "java.math.BigInteger":
    "andNot/1 bitCount/0 byteValueExact/0 clearBit/1 flipBit/1 getLowestSetBit/0 modInverse/1 new/1 new/2 new/3 new/4 parallelMultiply/1 probablePrime/2 setBit/1 shortValueExact/0 sqrtAndRemainder/0 toByteArray/0",
  "java.math.MathContext": "new/1",
  "java.math.RoundingMode": "valueOf/1",
  "java.nio.charset.Charset":
    "aliases/0 availableCharsets/0 canEncode/0 contains/1 decode/1 displayName/0 displayName/1 encode/1 forName/1 forName/2 isRegistered/0 isSupported/1 new/2 newDecoder/0 newEncoder/0",
  "java.sql.SQLException":
    "forEach/1 getErrorCode/0 getNextException/0 getSQLState/0 iterator/0 new/2 new/3 new/4 setNextException/1 spliterator/0",
  "java.time.DayOfWeek": "adjustInto/1 from/1 get/1 getLong/1 isSupported/1 query/1 range/1",
  "java.time.Duration":
    "dividedBy/1 from/1 get/1 getUnits/0 minus/2 minusDays/1 minusHours/1 minusMillis/1 minusNanos/1 of/2 parse/1 plus/2 plusNanos/1 subtractFrom/1 toNanosPart/0 truncatedTo/1 withNanos/1 withSeconds/1",
  "java.time.LocalDate":
    "adjustInto/1 atStartOfDay/1 atTime/1 atTime/3 atTime/4 datesUntil/2 from/1 get/1 getChronology/0 getEra/0 getLong/1 isSupported/1 now/1 ofInstant/2 query/1 range/1 toEpochSecond/2 with/1 with/2",
  "java.time.LocalDateTime":
    "adjustInto/1 atOffset/1 atZone/1 from/1 get/1 getLong/1 isSupported/1 now/1 of/6 of/7 ofEpochSecond/3 ofInstant/2 query/1 range/1 truncatedTo/1 with/1 with/2 withDayOfYear/1 withNano/1",
  "java.time.LocalTime":
    "adjustInto/1 atOffset/1 from/1 get/1 getLong/1 isSupported/1 minus/2 now/1 ofInstant/2 query/1 range/1 toEpochSecond/2 truncatedTo/1 with/1 with/2",
  "java.time.Month":
    "adjustInto/1 firstDayOfYear/1 firstMonthOfQuarter/0 from/1 get/1 getLong/1 isSupported/1 query/1 range/1",
  "java.time.Period":
    "from/1 get/1 getChronology/0 getUnits/0 minus/1 minusDays/1 minusMonths/1 minusYears/1 multipliedBy/1 parse/1 plus/1 subtractFrom/1 withDays/1 withMonths/1 withYears/1",
  "java.time.Year":
    "adjustInto/1 atDay/1 atMonth/1 atMonthDay/1 compareTo/1 format/1 from/1 get/1 getLong/1 getValue/0 isAfter/1 isBefore/1 isLeap/0 isSupported/1 isValidMonthDay/1 length/0 minus/1 minus/2 minusYears/1 now/0 now/1 of/1 parse/1 parse/2 plus/1 plus/2 plusYears/1 query/1 range/1 until/2 with/1 with/2",
  "java.time.chrono.ChronoLocalDate":
    "adjustInto/1 atTime/1 compareTo/1 format/1 from/1 getChronology/0 getEra/0 isAfter/1 isBefore/1 isEqual/1 isLeapYear/0 isSupported/1 lengthOfMonth/0 lengthOfYear/0 minus/1 minus/2 plus/1 query/1 timeLineOrder/0 until/1 with/1 with/2",
  "java.time.chrono.ChronoLocalDateTime":
    "adjustInto/1 atZone/1 compareTo/1 format/1 from/1 getChronology/0 isAfter/1 isBefore/1 isEqual/1 isSupported/1 minus/1 minus/2 plus/1 query/1 timeLineOrder/0 toEpochSecond/1 toInstant/1 toLocalDate/0 toLocalTime/0 with/1 with/2",
  "java.time.format.DateTimeFormatter":
    "formatTo/2 getChronology/0 getDecimalStyle/0 getLocale/0 getResolverFields/0 getResolverStyle/0 getZone/0 localizedBy/1 ofLocalizedDate/1 ofLocalizedDateTime/1 ofLocalizedDateTime/2 ofLocalizedPattern/1 ofLocalizedTime/1 parse/1 parse/2 parseBest/2+ parseUnresolved/2 parsedExcessDays/0 parsedLeapSecond/0 toFormat/0 toFormat/1 withChronology/1 withDecimalStyle/1 withResolverFields/1 withResolverFields/1+ withResolverStyle/1 withZone/1",
  "java.time.format.TextStyle": "asNormal/0 asStandalone/0 isStandalone/0",
  "java.time.temporal.ChronoUnit": "addTo/2 isDurationEstimated/0 isSupportedBy/1",
  "java.time.temporal.Temporal": "isSupported/1 minus/1 minus/2 plus/1 with/1 with/2",
  "java.time.temporal.TemporalAccessor": "get/1 getLong/1 isSupported/1 query/1 range/1",
  "java.time.temporal.TemporalAmount": "get/1 getUnits/0 subtractFrom/1",
  "java.time.temporal.TemporalUnit":
    "addTo/2 isDateBased/0 isDurationEstimated/0 isSupportedBy/1 isTimeBased/0",
  "java.util.ArrayDeque": "spliterator/0",
  "java.util.ArrayList": "spliterator/0",
  "java.util.Arrays":
    "binarySearch/2 binarySearch/4 binarySearch/5 compare/2 compare/3 compare/6 compare/7 compareUnsigned/2 compareUnsigned/6 copyOf/3 copyOfRange/4 equals/3 equals/6 equals/7 mismatch/2 mismatch/3 mismatch/6 mismatch/7 parallelPrefix/2 parallelPrefix/4 parallelSetAll/2 parallelSort/1 parallelSort/2 parallelSort/3 parallelSort/4 spliterator/1 spliterator/3 stream/3",
  "java.util.Collection": "spliterator/0",
  "java.util.Collections":
    "asLifoQueue/1 checkedCollection/2 checkedList/2 checkedMap/3 checkedNavigableMap/3 checkedNavigableSet/2 checkedQueue/2 checkedSet/2 checkedSortedMap/3 checkedSortedSet/2 copy/2 emptyEnumeration/0 emptyListIterator/0 emptyNavigableMap/0 emptyNavigableSet/0 emptySortedMap/0 emptySortedSet/0 enumeration/1 indexOfSubList/2 lastIndexOfSubList/2 list/1 newSequencedSetFromMap/1 newSetFromMap/1 shuffle/2 synchronizedCollection/1 synchronizedNavigableMap/1 synchronizedNavigableSet/1 synchronizedSet/1 synchronizedSortedMap/1 synchronizedSortedSet/1 unmodifiableNavigableMap/1 unmodifiableNavigableSet/1 unmodifiableSequencedCollection/1 unmodifiableSequencedMap/1 unmodifiableSequencedSet/1 unmodifiableSortedMap/1 unmodifiableSortedSet/1",
  "java.util.DoubleSummaryStatistics": "combine/1 new/4",
  "java.util.EnumSet": "copyOf/1",
  "java.util.FormatFlagsConversionMismatchException": "getConversion/0 getFlags/0",
  "java.util.HashSet": "newHashSet/1 spliterator/0",
  "java.util.IllegalFormatConversionException": "getArgumentClass/0 getConversion/0",
  "java.util.IllegalFormatPrecisionException": "getPrecision/0",
  "java.util.IntSummaryStatistics": "combine/1 new/4",
  "java.util.LinkedHashMap": "newLinkedHashMap/1",
  "java.util.LinkedHashSet": "newLinkedHashSet/1 spliterator/0",
  "java.util.LinkedList": "spliterator/0",
  "java.util.List": "spliterator/0",
  "java.util.Locale":
    "availableLocales/0 caseFoldLanguageTag/1 filter/2 filter/3 filterTags/2 filterTags/3 getAvailableLocales/0 getDefault/1 getDisplayCountry/0 getDisplayCountry/1 getDisplayLanguage/0 getDisplayLanguage/1 getDisplayName/0 getDisplayName/1 getDisplayScript/0 getDisplayScript/1 getDisplayVariant/0 getDisplayVariant/1 getExtension/1 getExtensionKeys/0 getISO3Country/0 getISO3Language/0 getISOCountries/0 getISOCountries/1 getISOLanguages/0 getScript/0 getUnicodeLocaleAttributes/0 getUnicodeLocaleKeys/0 getUnicodeLocaleType/1 getVariant/0 hasExtensions/0 lookup/2 lookupTag/2 new/3 of/3 setDefault/2 stripExtensions/0",
  "java.util.LongSummaryStatistics": "combine/1 new/4",
  "java.util.MissingFormatArgumentException": "getFormatSpecifier/0",
  "java.util.MissingFormatWidthException": "getFormatSpecifier/0",
  "java.util.MissingResourceException": "getClassName/0 getKey/0",
  "java.util.Objects": "checkFromIndexSize/3 checkFromToIndex/3 checkIndex/2 toIdentityString/1",
  "java.util.OptionalDouble": "stream/0",
  "java.util.OptionalInt": "stream/0",
  "java.util.OptionalLong": "stream/0",
  "java.util.PrimitiveIterator": "forEachRemaining/1",
  "java.util.PrimitiveIterator.OfDouble": "forEachRemaining/1",
  "java.util.PrimitiveIterator.OfInt": "forEachRemaining/1",
  "java.util.PrimitiveIterator.OfLong": "forEachRemaining/1",
  "java.util.PriorityQueue": "new/1 spliterator/0",
  "java.util.Random":
    "doubles/2 doubles/3 from/1 isDeprecated/0 longs/0 longs/1 longs/2 longs/3 nextExponential/0 nextFloat/1 nextFloat/2 nextGaussian/2",
  "java.util.Scanner":
    "delimiter/0 findAll/1 findInLine/1 findWithinHorizon/2 hasNext/1 hasNextBigDecimal/0 hasNextBigInteger/0 hasNextBigInteger/1 hasNextByte/0 hasNextByte/1 hasNextFloat/0 hasNextInt/1 hasNextLong/1 hasNextShort/0 hasNextShort/1 ioException/0 locale/0 match/0 new/1 new/2 next/1 nextBigInteger/0 nextBigInteger/1 nextByte/1 nextInt/1 nextLong/1 nextShort/1 radix/0 reset/0 skip/1 tokens/0 useDelimiter/1 useRadix/1",
  "java.util.SequencedMap": "sequencedEntrySet/0 sequencedKeySet/0 sequencedValues/0",
  "java.util.Set": "spliterator/0",
  "java.util.SortedSet": "spliterator/0",
  "java.util.StringTokenizer": "asIterator/0 new/3 nextElement/0 nextToken/1",
  "java.util.TreeMap": "new/1",
  "java.util.TreeSet": "new/1 spliterator/0",
  "java.util.UnknownFormatConversionException": "getConversion/0",
  "java.util.Vector":
    "capacity/0 copyInto/1 elements/0 indexOf/2 insertElementAt/2 lastIndexOf/2 new/2 removeElement/1 removeElementAt/1 setElementAt/2 setSize/1 spliterator/0",
  "java.util.concurrent.atomic.AtomicInteger":
    "compareAndExchange/2 compareAndExchangeAcquire/2 compareAndExchangeRelease/2 getAcquire/0 getAndAccumulate/2 getOpaque/0 getPlain/0 lazySet/1 setOpaque/1 setPlain/1 setRelease/1 weakCompareAndSet/2 weakCompareAndSetAcquire/2 weakCompareAndSetPlain/2 weakCompareAndSetRelease/2 weakCompareAndSetVolatile/2",
  "java.util.concurrent.atomic.AtomicLong":
    "accumulateAndGet/2 compareAndExchange/2 compareAndExchangeAcquire/2 compareAndExchangeRelease/2 compareAndSet/2 getAcquire/0 getAndAccumulate/2 getAndDecrement/0 getAndSet/1 getAndUpdate/1 getOpaque/0 getPlain/0 lazySet/1 setOpaque/1 setPlain/1 setRelease/1 updateAndGet/1 weakCompareAndSet/2 weakCompareAndSetAcquire/2 weakCompareAndSetPlain/2 weakCompareAndSetRelease/2 weakCompareAndSetVolatile/2",
  "java.util.regex.MatchResult": "end/1 group/1 hasMatch/0 namedGroups/0 start/1",
  "java.util.regex.Matcher":
    "appendReplacement/2 appendTail/1 end/1 hasAnchoringBounds/0 hasMatch/0 hasTransparentBounds/0 namedGroups/0 quoteReplacement/1 region/2 regionEnd/0 regionStart/0 replaceFirst/1 requireEnd/0 start/1 toMatchResult/0 useAnchoringBounds/1 usePattern/1 useTransparentBounds/1",
  "java.util.regex.Pattern": "namedGroups/0 split/2 splitAsStream/1 splitWithDelimiters/2",
  "java.util.stream.BaseStream": "spliterator/0",
  "java.util.stream.Collector": "characteristics/0",
  "java.util.stream.Collectors":
    "groupingByConcurrent/1 groupingByConcurrent/2 groupingByConcurrent/3 toConcurrentMap/2 toConcurrentMap/3 toConcurrentMap/4 toUnmodifiableMap/3",
  "java.util.stream.DoubleStream": "builder/0 mapMulti/1 spliterator/0",
  "java.util.stream.IntStream": "builder/0 mapMulti/1 spliterator/0",
  "java.util.stream.LongStream": "builder/0 mapMulti/1 spliterator/0",
  "java.util.stream.Stream":
    "flatMapToDouble/1 flatMapToLong/1 mapMultiToDouble/1 mapMultiToInt/1 mapMultiToLong/1",
};
/** Campos e classes internas que o JDK tem e a biblioteca do motor não. */
export const MISSING_FIELDS: Record<string, string> = {
  "java.io.Reader": "lock",
  "java.lang.Boolean": "TYPE",
  "java.lang.Byte": "TYPE",
  "java.lang.Character":
    "COMBINING_SPACING_MARK CONNECTOR_PUNCTUATION CONTROL CURRENCY_SYMBOL DASH_PUNCTUATION DECIMAL_DIGIT_NUMBER DIRECTIONALITY_ARABIC_NUMBER DIRECTIONALITY_BOUNDARY_NEUTRAL DIRECTIONALITY_COMMON_NUMBER_SEPARATOR DIRECTIONALITY_EUROPEAN_NUMBER DIRECTIONALITY_EUROPEAN_NUMBER_SEPARATOR DIRECTIONALITY_EUROPEAN_NUMBER_TERMINATOR DIRECTIONALITY_FIRST_STRONG_ISOLATE DIRECTIONALITY_LEFT_TO_RIGHT DIRECTIONALITY_LEFT_TO_RIGHT_EMBEDDING DIRECTIONALITY_LEFT_TO_RIGHT_ISOLATE DIRECTIONALITY_LEFT_TO_RIGHT_OVERRIDE DIRECTIONALITY_NONSPACING_MARK DIRECTIONALITY_OTHER_NEUTRALS DIRECTIONALITY_PARAGRAPH_SEPARATOR DIRECTIONALITY_POP_DIRECTIONAL_FORMAT DIRECTIONALITY_POP_DIRECTIONAL_ISOLATE DIRECTIONALITY_RIGHT_TO_LEFT DIRECTIONALITY_RIGHT_TO_LEFT_ARABIC DIRECTIONALITY_RIGHT_TO_LEFT_EMBEDDING DIRECTIONALITY_RIGHT_TO_LEFT_ISOLATE DIRECTIONALITY_RIGHT_TO_LEFT_OVERRIDE DIRECTIONALITY_SEGMENT_SEPARATOR DIRECTIONALITY_UNDEFINED DIRECTIONALITY_WHITESPACE ENCLOSING_MARK END_PUNCTUATION FINAL_QUOTE_PUNCTUATION FORMAT INITIAL_QUOTE_PUNCTUATION LETTER_NUMBER LINE_SEPARATOR LOWERCASE_LETTER MATH_SYMBOL MAX_CODE_POINT MAX_HIGH_SURROGATE MAX_LOW_SURROGATE MAX_RADIX MAX_SURROGATE MIN_CODE_POINT MIN_HIGH_SURROGATE MIN_LOW_SURROGATE MIN_RADIX MIN_SUPPLEMENTARY_CODE_POINT MIN_SURROGATE MODIFIER_LETTER MODIFIER_SYMBOL NON_SPACING_MARK OTHER_LETTER OTHER_NUMBER OTHER_PUNCTUATION OTHER_SYMBOL PARAGRAPH_SEPARATOR PRIVATE_USE SPACE_SEPARATOR START_PUNCTUATION SURROGATE Subset TITLECASE_LETTER TYPE UNASSIGNED UPPERCASE_LETTER UnicodeBlock UnicodeScript",
  "java.lang.Double": "MAX_EXPONENT MIN_EXPONENT MIN_NORMAL PRECISION TYPE",
  "java.lang.Enum": "EnumDesc",
  "java.lang.Float": "MAX_EXPONENT MIN_EXPONENT MIN_NORMAL PRECISION TYPE",
  "java.lang.Integer": "TYPE",
  "java.lang.Long": "TYPE",
  "java.lang.Short": "TYPE",
  "java.lang.System": "Logger LoggerFinder",
  "java.lang.Void": "TYPE",
  "java.math.BigDecimal":
    "ROUND_CEILING ROUND_DOWN ROUND_FLOOR ROUND_HALF_DOWN ROUND_HALF_EVEN ROUND_HALF_UP ROUND_UNNECESSARY ROUND_UP",
  "java.nio.charset.StandardCharsets": "UTF_16 UTF_16BE UTF_16LE",
  "java.time.LocalDateTime": "MAX MIN",
  "java.time.Year": "MAX_VALUE MIN_VALUE",
  "java.time.format.DateTimeFormatter":
    "BASIC_ISO_DATE ISO_DATE_TIME ISO_INSTANT ISO_OFFSET_DATE ISO_OFFSET_DATE_TIME ISO_OFFSET_TIME ISO_ORDINAL_DATE ISO_TIME ISO_WEEK_DATE ISO_ZONED_DATE_TIME RFC_1123_DATE_TIME",
  "java.time.temporal.ChronoUnit": "ERAS FOREVER MILLENNIA",
  "java.util.Collections": "EMPTY_MAP EMPTY_SET",
  "java.util.Locale":
    "Builder CANADA CANADA_FRENCH CHINA CHINESE Category FRANCE FRENCH FilteringMode GERMAN GERMANY ITALIAN ITALY IsoCountryCode JAPAN JAPANESE KOREA KOREAN LanguageRange PRC PRIVATE_USE_EXTENSION SIMPLIFIED_CHINESE TAIWAN TRADITIONAL_CHINESE UNICODE_LOCALE_EXTENSION",
  "java.util.Vector": "capacityIncrement elementCount elementData",
  "java.util.regex.Pattern":
    "CANON_EQ COMMENTS LITERAL UNICODE_CASE UNICODE_CHARACTER_CLASS UNIX_LINES",
  "java.util.stream.DoubleStream": "Builder DoubleMapMultiConsumer",
  "java.util.stream.IntStream": "Builder IntMapMultiConsumer",
  "java.util.stream.LongStream": "Builder LongMapMultiConsumer",
};

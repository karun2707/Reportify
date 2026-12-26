import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import COLORS from '../../constants/Colors';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { buildStudentDashboard, relativeTime } from '../domain/studentDashboard';
import { accessibilityService } from '../services/accessibilityService';

// ---------------------------------------------------------------- design tokens

const SIDEBAR_WIDTH = 280; // matches app/(student)/_layout.js on tablet/desktop
const MAX_CONTENT_WIDTH = 1280;

const INK = {
  strong: '#0f172a',
  body: '#334155',
  muted: '#64748b',
  faint: '#94a3b8',
  line: '#e2e8f0',
  lineSoft: '#f1f5f9',
  canvas: '#f5f7fb',
};

const TONES = {
  success: { fg: '#15803d', bg: '#ecfdf3', bar: '#22c55e' },
  info: { fg: '#1d4ed8', bg: '#eff6ff', bar: '#2563eb' },
  warning: { fg: '#b45309', bg: '#fffbeb', bar: '#f59e0b' },
  danger: { fg: '#b91c1c', bg: '#fef2f2', bar: '#ef4444' },
  neutral: { fg: '#475569', bg: '#f1f5f9', bar: '#cbd5e1' },
};

const NOTIFICATION_ICONS = {
  assignment: { icon: 'document-text-outline', tone: 'info' },
  grade: { icon: 'ribbon-outline', tone: 'success' },
  attendance: { icon: 'calendar-clear-outline', tone: 'warning' },
  announcement: { icon: 'megaphone-outline', tone: 'info' },
  message: { icon: 'mail-outline', tone: 'info' },
  other: { icon: 'notifications-outline', tone: 'neutral' },
};

const ATTENTION_ICONS = {
  attendance: 'calendar-clear-outline',
  grade: 'trending-down-outline',
  pending: 'hourglass-outline',
};

const PRIMARY_LINKS = [
  { title: 'My Courses', caption: 'Enrolled subjects', icon: 'book-outline', route: '/(student)/courses', tone: 'info' },
  { title: 'Grades', caption: 'Scores & results', icon: 'bar-chart-outline', route: '/(student)/grades', tone: 'success' },
  { title: 'Assignments', caption: 'Coursework', icon: 'document-text-outline', route: '/(student)/assignments', tone: 'info' },
  { title: 'Attendance', caption: 'Class presence', icon: 'checkmark-done-outline', route: '/(student)/attendance', tone: 'warning' },
  { title: 'Analytics', caption: 'Reports & PDF export', icon: 'analytics-outline', route: '/(student)/analytics', tone: 'info' },
  { title: 'Schedule', caption: 'Weekly timetable', icon: 'time-outline', route: '/(student)/schedule', tone: 'neutral' },
  { title: 'Messages', caption: 'Inbox', icon: 'chatbubbles-outline', route: '/(student)/messages', tone: 'success' },
  { title: 'Enroll', caption: 'Add a course', icon: 'add-circle-outline', route: '/(student)/enroll-course', tone: 'warning' },
];

const MORE_LINKS = [
  { title: 'Calendar', icon: 'calendar-outline', route: '/(student)/calendar' },
  { title: 'Resources', icon: 'folder-open-outline', route: '/(student)/resources' },
  { title: 'Library', icon: 'library-outline', route: '/(student)/library' },
  { title: 'Study Planner', icon: 'create-outline', route: '/(student)/study-planner' },
  { title: 'Documents', icon: 'document-outline', route: '/(student)/documents' },
  { title: 'Achievements', icon: 'trophy-outline', route: '/(student)/achievements' },
  { title: 'Forum', icon: 'chatbox-ellipses-outline', route: '/(student)/discussion-forum' },
  { title: 'Career', icon: 'briefcase-outline', route: '/(student)/career-services' },
  { title: 'Extracurricular', icon: 'star-outline', route: '/(student)/extracurricular' },
  { title: 'Scholarship', icon: 'cash-outline', route: '/(student)/scholarship' },
  { title: 'Wellness', icon: 'heart-outline', route: '/(student)/wellness' },
  { title: 'Insights', icon: 'bulb-outline', route: '/(student)/personal-insights' },
  { title: 'Feedback', icon: 'chatbox-outline', route: '/(student)/feedback' },
  { title: 'Privacy', icon: 'lock-closed-outline', route: '/(student)/privacy-settings' },
  { title: 'Settings', icon: 'settings-outline', route: '/(student)/settings' },
  { title: 'Help', icon: 'help-circle-outline', route: '/(student)/help' },
];

const formatPercent = (v) => (v === null || v === undefined ? '—' : `${v}%`);

const formatToday = (date) =>
  date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

const initials = (name) =>
  (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

// ---------------------------------------------------------------- primitives

const Card = ({ style, children }) => <View style={[styles.card, style]}>{children}</View>;

const CardHeader = ({ title, subtitle, actionLabel, onAction }) => (
  <View style={styles.cardHeader}>
    <View style={{ flex: 1 }}>
      <Text style={styles.cardTitle}>{title}</Text>
      {subtitle ? <Text style={styles.cardSubtitle}>{subtitle}</Text> : null}
    </View>
    {actionLabel ? (
      <Pressable
        onPress={onAction}
        accessibilityRole="button"
        style={({ hovered, pressed }) => [styles.linkButton, (hovered || pressed) && styles.linkButtonActive]}>
        <Text style={styles.linkButtonText}>{actionLabel}</Text>
        <Ionicons name="arrow-forward" size={14} color={COLORS.primary} />
      </Pressable>
    ) : null}
  </View>
);

const ProgressBar = ({ value, tone = 'info', height = 6 }) => {
  const pct = Math.max(0, Math.min(100, value || 0));
  return (
    <View style={[styles.progressTrack, { height, borderRadius: height }]}>
      <View style={{ width: `${pct}%`, height, borderRadius: height, backgroundColor: TONES[tone].bar }} />
    </View>
  );
};

const Pill = ({ label, tone = 'neutral' }) => (
  <View style={[styles.pill, { backgroundColor: TONES[tone].bg }]}>
    <Text style={[styles.pillText, { color: TONES[tone].fg }]}>{label}</Text>
  </View>
);

const IconTile = ({ icon, tone = 'info', size = 40 }) => (
  <View style={[styles.iconTile, { width: size, height: size, borderRadius: size / 4, backgroundColor: TONES[tone].bg }]}>
    <Ionicons name={icon} size={Math.round(size * 0.5)} color={TONES[tone].fg} />
  </View>
);

const EmptyState = ({ icon, title, message }) => (
  <View style={styles.empty}>
    <View style={styles.emptyIcon}>
      <Ionicons name={icon} size={22} color={INK.muted} />
    </View>
    <Text style={styles.emptyTitle}>{title}</Text>
    {message ? <Text style={styles.emptyMessage}>{message}</Text> : null}
  </View>
);

const ScoreRing = ({ value, size = 112, stroke = 10 }) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value || 0));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.18)" strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#ffffff"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - pct / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={styles.ringValue}>{value === null || value === undefined ? '—' : Math.round(value)}</Text>
      <Text style={styles.ringLabel}>{value === null || value === undefined ? 'no grades' : 'overall %'}</Text>
    </View>
  );
};

// ---------------------------------------------------------------- sections

const Hero = memo(({ vm, now, compact, onBell, onProfile }) => {
  const meta = [
    vm.student.rollNo,
    vm.student.department,
    vm.student.year ? `Year ${vm.student.year}` : null,
    vm.semester,
  ].filter(Boolean);

  return (
    <LinearGradient colors={['#0b1736', '#1e3a8a', '#2563eb']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
      <View style={[styles.heroRow, compact && { flexDirection: 'column', alignItems: 'flex-start' }]}>
        <View style={{ flex: compact ? 0 : 1, alignSelf: 'stretch' }}>
          <View style={styles.heroTopRow}>
            <Text style={styles.heroDate}>{formatToday(now).toUpperCase()}</Text>
            <View style={styles.heroActions}>
              <Pressable
                onPress={onBell}
                accessibilityRole="button"
                accessibilityLabel={`Notifications, ${vm.unreadCount} unread`}
                style={({ hovered, pressed }) => [styles.heroIconButton, (hovered || pressed) && styles.heroIconButtonActive]}>
                <Ionicons name="notifications-outline" size={20} color="#fff" />
                {vm.unreadCount > 0 ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{vm.unreadCount > 9 ? '9+' : vm.unreadCount}</Text>
                  </View>
                ) : null}
              </Pressable>
              <Pressable onPress={onProfile} accessibilityRole="button" accessibilityLabel="Open profile settings">
                {vm.student.photo ? (
                  <Image source={{ uri: vm.student.photo }} style={styles.avatar} />
                ) : (
                  <View style={[styles.avatar, styles.avatarFallback]}>
                    <Text style={styles.avatarText}>{initials(vm.student.name)}</Text>
                  </View>
                )}
              </Pressable>
            </View>
          </View>

          <Text style={[styles.heroTitle, compact && { fontSize: 24 }]}>
            {vm.greeting}, {vm.student.firstName}
          </Text>
          <Text style={styles.heroSubtitle}>
            {vm.attention.some((a) => a.severity !== 'info')
              ? `You have ${vm.attention.filter((a) => a.severity !== 'info').length} item(s) that need your attention.`
              : vm.schedule.todays.length
                ? `You have ${vm.schedule.todays.length} class${vm.schedule.todays.length > 1 ? 'es' : ''} scheduled today.`
                : 'You are all caught up. Here is your academic overview.'}
          </Text>

          {meta.length ? (
            <View style={styles.heroMeta}>
              {meta.map((m) => (
                <View key={m} style={styles.heroChip}>
                  <Text style={styles.heroChipText}>{m}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={[styles.heroStanding, compact && styles.heroStandingCompact]}>
          <ScoreRing value={vm.kpis.overallAverage} size={compact ? 92 : 112} />
          <View style={{ marginLeft: 18 }}>
            <Text style={styles.heroStandingLabel}>Academic standing</Text>
            <Text style={styles.heroStandingValue}>Grade {vm.kpis.overallLetter}</Text>
            <Text style={styles.heroStandingCaption}>GPA {vm.kpis.gpa} / 4.00</Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
});

Hero.displayName = 'Hero';

const KpiCard = ({ icon, tone, label, value, unit, caption, progress, onPress, basis }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`${label}: ${value}${unit || ''}`}
    style={({ hovered, pressed }) => [styles.card, styles.kpi, { flexBasis: basis }, (hovered || pressed) && styles.cardHover]}>
    <View style={styles.kpiTop}>
      <Text style={styles.kpiLabel}>{label}</Text>
      <IconTile icon={icon} tone={tone} size={34} />
    </View>
    <View style={styles.kpiValueRow}>
      <Text style={styles.kpiValue}>{value}</Text>
      {unit ? <Text style={styles.kpiUnit}>{unit}</Text> : null}
    </View>
    {progress !== undefined ? <ProgressBar value={progress} tone={tone} height={4} /> : null}
    <Text style={styles.kpiCaption}>{caption}</Text>
  </Pressable>
);

const CourseRow = memo(({ course, last, onPress, compact }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`${course.name}, average ${formatPercent(course.average)}, grade ${course.letter}`}
    style={({ hovered, pressed }) => [styles.courseRow, !last && styles.rowDivider, (hovered || pressed) && styles.rowHover]}>
    <View style={styles.courseCode}>
      <Text style={styles.courseCodeText}>{course.code || '—'}</Text>
    </View>
    <View style={{ flex: 1, minWidth: 0 }}>
      <Text style={styles.courseName} numberOfLines={1}>{course.name}</Text>
      <Text style={styles.courseMeta} numberOfLines={1}>
        {[course.teacher, course.credits ? `${course.credits} credits` : null, compact ? null : course.room]
          .filter(Boolean)
          .join('  ·  ') || 'Details unavailable'}
      </Text>
      {compact ? (
        <View style={{ marginTop: 8 }}>
          <ProgressBar value={course.average} tone={course.tone} />
        </View>
      ) : null}
    </View>
    {!compact ? (
      <View style={styles.courseProgress}>
        <ProgressBar value={course.average} tone={course.tone} />
        <Text style={styles.courseProgressText}>
          {course.gradedCount}/{course.totalAssessments} graded
        </Text>
      </View>
    ) : null}
    <View style={styles.courseScore}>
      <Text style={styles.courseScoreValue}>{formatPercent(course.average)}</Text>
      <Pill label={course.letter} tone={course.tone} />
    </View>
  </Pressable>
));

CourseRow.displayName = 'CourseRow';

const ScheduleCard = ({ schedule, onOpen }) => {
  const showing = schedule.todays.length ? schedule.todays : schedule.next ? schedule.next.sessions : [];
  const heading = schedule.todays.length
    ? 'Today'
    : schedule.next
      ? schedule.next.offset === 1
        ? 'Tomorrow'
        : `Next: ${schedule.next.day}`
      : null;

  return (
    <Card>
      <CardHeader title="Class schedule" subtitle="This week at a glance" actionLabel="Timetable" onAction={onOpen} />
      <View style={styles.weekStrip}>
        {schedule.weekly.map((d) => (
          <View key={d.day} style={[styles.weekDay, d.isToday && styles.weekDayToday]}>
            <Text style={[styles.weekDayName, d.isToday && styles.weekDayTextToday]}>{d.day}</Text>
            <Text style={[styles.weekDayCount, d.isToday && styles.weekDayTextToday]}>{d.count}</Text>
            <Text style={[styles.weekDayUnit, d.isToday && { color: 'rgba(255,255,255,0.8)' }]}>
              {d.count === 1 ? 'class' : 'classes'}
            </Text>
          </View>
        ))}
      </View>

      {showing.length ? (
        <>
          {!schedule.todays.length ? (
            <Text style={styles.scheduleNote}>No classes today — here is what comes next.</Text>
          ) : null}
          <Text style={styles.scheduleHeading}>{heading}</Text>
          {showing.map((s, i) => (
            <View key={`${s.courseId}-${s.day}-${i}`} style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                <View style={styles.timelineDot} />
                {i < showing.length - 1 ? <View style={styles.timelineLine} /> : null}
              </View>
              <View style={styles.timelineBody}>
                <Text style={styles.timelineTime}>{s.time || 'Time TBA'}</Text>
                <Text style={styles.timelineTitle} numberOfLines={1}>
                  {s.code ? `${s.code} · ` : ''}
                  {s.name}
                </Text>
                {s.room ? (
                  <View style={styles.inlineMeta}>
                    <Ionicons name="location-outline" size={12} color={INK.muted} />
                    <Text style={styles.timelineRoom}>{s.room}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          ))}
        </>
      ) : (
        <EmptyState icon="calendar-outline" title="No classes scheduled" message="Your timetable will appear here once courses have schedules." />
      )}
    </Card>
  );
};

const AttentionCard = ({ items, onPress }) => (
  <Card>
    <CardHeader title="Needs attention" subtitle="Based on your grades and attendance" />
    {items.length ? (
      items.slice(0, 5).map((item, i, arr) => (
        <Pressable
          key={item.id}
          onPress={() => onPress(item)}
          accessibilityRole="button"
          accessibilityLabel={`${item.title}, ${item.detail}, ${item.value}`}
          style={({ hovered, pressed }) => [styles.listRow, i < arr.length - 1 && styles.rowDivider, (hovered || pressed) && styles.rowHover]}>
          <IconTile icon={ATTENTION_ICONS[item.kind]} tone={item.severity} size={34} />
          <View style={{ flex: 1, marginLeft: 12, minWidth: 0 }}>
            <Text style={styles.listTitle}>{item.title}</Text>
            <Text style={styles.listSubtitle} numberOfLines={1}>{item.detail}</Text>
          </View>
          <Pill label={item.value} tone={item.severity} />
        </Pressable>
      ))
    ) : (
      <EmptyState icon="checkmark-circle-outline" title="You're on track" message="No low scores or attendance issues right now." />
    )}
  </Card>
);

const NotificationRow = ({ n, last, now }) => {
  const meta = NOTIFICATION_ICONS[n.type] || NOTIFICATION_ICONS.other;
  return (
    <View style={[styles.listRow, !last && styles.rowDivider]}>
      <IconTile icon={meta.icon} tone={meta.tone} size={34} />
      <View style={{ flex: 1, marginLeft: 12, minWidth: 0 }}>
        <View style={styles.inlineMeta}>
          <Text style={[styles.listTitle, { flex: 1 }]} numberOfLines={1}>{n.title}</Text>
          {!n.read ? <View style={styles.unreadDot} /> : null}
        </View>
        <Text style={styles.listSubtitle} numberOfLines={2}>{n.message}</Text>
        {n.createdAt ? <Text style={styles.listTime}>{relativeTime(n.createdAt, now)}</Text> : null}
      </View>
    </View>
  );
};

const NotificationsCard = ({ notifications, unread, now, onViewAll }) => (
  <Card>
    <CardHeader
      title="Notifications"
      subtitle={unread ? `${unread} unread` : 'All caught up'}
      actionLabel={notifications.length > 3 ? 'View all' : undefined}
      onAction={onViewAll}
    />
    {notifications.length ? (
      notifications.slice(0, 3).map((n, i, arr) => <NotificationRow key={n.id || i} n={n} now={now} last={i === arr.length - 1} />)
    ) : (
      <EmptyState icon="notifications-off-outline" title="No notifications" message="Grade updates and announcements will show up here." />
    )}
  </Card>
);

const AssessmentCard = ({ assessments, strongest, weakest }) => (
  <Card>
    <CardHeader title="Assessment breakdown" subtitle="Average score by assessment type across all courses" />
    {assessments.map((a) => (
      <View key={a.key} style={styles.assessmentRow}>
        <View style={styles.assessmentLabelRow}>
          <Text style={styles.assessmentLabel}>{a.label}</Text>
          <Text style={[styles.assessmentValue, { color: TONES[a.tone].fg }]}>{formatPercent(a.average)}</Text>
        </View>
        <ProgressBar value={a.average} tone={a.tone} height={8} />
        <Text style={styles.assessmentCount}>{a.count} score{a.count === 1 ? '' : 's'} recorded</Text>
      </View>
    ))}
    {strongest || weakest ? (
      <View style={styles.insightRow}>
        {strongest ? (
          <View style={[styles.insight, { backgroundColor: TONES.success.bg }]}>
            <Ionicons name="trending-up" size={16} color={TONES.success.fg} />
            <View style={{ marginLeft: 8, flex: 1 }}>
              <Text style={[styles.insightLabel, { color: TONES.success.fg }]}>Strongest</Text>
              <Text style={styles.insightValue} numberOfLines={1}>
                {strongest.code || strongest.name} · {strongest.average}%
              </Text>
            </View>
          </View>
        ) : null}
        {weakest ? (
          <View style={[styles.insight, { backgroundColor: TONES.warning.bg }]}>
            <Ionicons name="flag-outline" size={16} color={TONES.warning.fg} />
            <View style={{ marginLeft: 8, flex: 1 }}>
              <Text style={[styles.insightLabel, { color: TONES.warning.fg }]}>Focus area</Text>
              <Text style={styles.insightValue} numberOfLines={1}>
                {weakest.code || weakest.name} · {weakest.average}%
              </Text>
            </View>
          </View>
        ) : null}
      </View>
    ) : null}
  </Card>
);

// ---------------------------------------------------------------- screen

const StudentDashboard = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserById, getUserCourses, getStudentPerformances, getUserNotifications, calculateStudentGPA, loading } =
    useData();
  const { width } = useWindowDimensions();

  const [raw, setRaw] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [refreshing, setRefreshing] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const contentWidth = Math.min(MAX_CONTENT_WIDTH, width >= 768 ? width - SIDEBAR_WIDTH : width);
  const isWide = contentWidth >= 1000;
  const isCompact = contentWidth < 640;

  const load = useCallback(async () => {
    if (loading || !auth.userId) return;
    try {
      const [student, courses, performances, notifications, gpa] = await Promise.all([
        getUserById(auth.userId),
        getUserCourses(auth.userId),
        getStudentPerformances(auth.userId),
        getUserNotifications(auth.userId).catch(() => []),
        calculateStudentGPA(auth.userId),
      ]);
      if (!student) {
        setStatus('error');
        return;
      }
      setRaw({ student, courses: courses || [], performances: performances || [], notifications, gpa });
      setNow(new Date());
      setStatus('ready');
    } catch (error) {
      console.error('Error loading student dashboard:', error);
      setStatus('error');
    }
    // The data layer functions are recreated on every provider render, so they are
    // intentionally left out of the deps to avoid a fetch loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, auth.userId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    accessibilityService
      .isScreenReaderEnabled()
      .then((enabled) => enabled && accessibilityService.announceForAccessibility('Student dashboard loaded.'))
      .catch(() => {});
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const vm = useMemo(() => (raw ? buildStudentDashboard({ ...raw, now }) : null), [raw, now]);
  const go = useCallback((route) => router.push(route), [router]);

  if (status === 'loading' || loading) {
    return (
      <View style={styles.centered}>
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.centeredText}>Loading your dashboard…</Text>
      </View>
    );
  }

  if (status === 'error' || !vm) {
    return (
      <View style={styles.centered}>
        <Stack.Screen options={{ headerShown: false }} />
        <EmptyState icon="cloud-offline-outline" title="We couldn't load your dashboard" message="Check your connection and try again." />
        <Pressable onPress={() => { setStatus('loading'); load(); }} style={styles.primaryButton} accessibilityRole="button">
          <Ionicons name="refresh" size={16} color="#fff" />
          <Text style={styles.primaryButtonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const kpiBasis = isWide ? '22%' : '45%';
  const linkBasis = isWide ? '22%' : isCompact ? '45%' : '30%';

  const mainColumn = (
    <>
      <Card>
        <CardHeader
          title="Course performance"
          subtitle={`${vm.kpis.courseCount} enrolled course${vm.kpis.courseCount === 1 ? '' : 's'}${vm.semester ? ` · ${vm.semester}` : ''}`}
          actionLabel="Gradebook"
          onAction={() => go('/(student)/grades')}
        />
        {vm.courses.length ? (
          <>
            {!isCompact ? (
              <View style={styles.tableHead}>
                <Text style={[styles.tableHeadText, { flex: 1, marginLeft: 76 }]}>Course</Text>
                <Text style={[styles.tableHeadText, { width: 160 }]}>Progress</Text>
                <Text style={[styles.tableHeadText, { width: 96, textAlign: 'right' }]}>Average</Text>
              </View>
            ) : null}
            {vm.courses.map((c, i) => (
              <CourseRow
                key={c.id || i}
                course={c}
                compact={isCompact}
                last={i === vm.courses.length - 1}
                onPress={() => go('/(student)/grades')}
              />
            ))}
          </>
        ) : (
          <View>
            <EmptyState icon="book-outline" title="No courses yet" message="Enroll in a course to start tracking your performance." />
            <Pressable onPress={() => go('/(student)/enroll-course')} style={[styles.primaryButton, { alignSelf: 'center' }]}>
              <Ionicons name="add" size={16} color="#fff" />
              <Text style={styles.primaryButtonText}>Enroll in a course</Text>
            </Pressable>
          </View>
        )}
      </Card>
      <AssessmentCard assessments={vm.assessments} strongest={vm.strongest} weakest={vm.weakest} />
    </>
  );

  const scheduleCard = <ScheduleCard schedule={vm.schedule} onOpen={() => go('/(student)/schedule')} />;
  const attentionCard = (
    <AttentionCard
      items={vm.attention}
      onPress={(item) => go(item.kind === 'attendance' ? '/(student)/attendance' : '/(student)/grades')}
    />
  );
  const notificationsCard = (
    <NotificationsCard
      notifications={vm.notifications}
      unread={vm.unreadCount}
      now={now}
      onViewAll={() => setShowNotifications(true)}
    />
  );

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        contentContainerStyle={[styles.scroll, isCompact && { padding: 16 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}>
        <View style={styles.container}>
          <Hero
            vm={vm}
            now={now}
            compact={isCompact}
            onBell={() => setShowNotifications(true)}
            onProfile={() => go('/(student)/settings')}
          />

          {/* KPIs */}
          <View style={styles.grid}>
            <KpiCard
              basis={kpiBasis}
              icon="school-outline"
              tone="info"
              label="Cumulative GPA"
              value={vm.kpis.gpa}
              unit=" / 4.00"
              progress={(parseFloat(vm.kpis.gpa) / 4) * 100}
              caption="Across all graded courses"
              onPress={() => go('/(student)/grades')}
            />
            <KpiCard
              basis={kpiBasis}
              icon="ribbon-outline"
              tone={vm.kpis.overallTone === 'neutral' ? 'info' : vm.kpis.overallTone}
              label="Overall average"
              value={vm.kpis.overallAverage ?? '—'}
              unit={vm.kpis.overallAverage !== null ? '%' : ''}
              progress={vm.kpis.overallAverage ?? 0}
              caption={vm.kpis.overallAverage !== null ? `Letter grade ${vm.kpis.overallLetter}` : 'No grades published yet'}
              onPress={() => go('/(student)/analytics')}
            />
            <KpiCard
              basis={kpiBasis}
              icon="checkmark-done-outline"
              tone={vm.kpis.attendanceTone === 'neutral' ? 'warning' : vm.kpis.attendanceTone}
              label="Attendance"
              value={vm.kpis.attendance ?? '—'}
              unit={vm.kpis.attendance !== null ? '%' : ''}
              progress={vm.kpis.attendance ?? 0}
              caption={vm.kpis.attendance !== null ? 'Minimum required: 75%' : 'Not recorded yet'}
              onPress={() => go('/(student)/attendance')}
            />
            <KpiCard
              basis={kpiBasis}
              icon="library-outline"
              tone="success"
              label="Enrolled courses"
              value={vm.kpis.courseCount}
              caption={`${vm.kpis.totalCredits} total credit${vm.kpis.totalCredits === 1 ? '' : 's'} this term`}
              onPress={() => go('/(student)/courses')}
            />
          </View>

          {/* Main content */}
          {isWide ? (
            <View style={styles.columns}>
              <View style={styles.mainCol}>{mainColumn}</View>
              <View style={styles.sideCol}>
                {scheduleCard}
                {attentionCard}
                {notificationsCard}
              </View>
            </View>
          ) : (
            <View style={styles.stack}>
              {attentionCard}
              {scheduleCard}
              {mainColumn}
              {notificationsCard}
            </View>
          )}

          {/* Quick access */}
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Quick access</Text>
            <Text style={styles.sectionSubtitle}>Jump straight to the tools you use most</Text>
          </View>
          <View style={styles.grid}>
            {PRIMARY_LINKS.map((l) => (
              <Pressable
                key={l.route}
                onPress={() => go(l.route)}
                accessibilityRole="button"
                accessibilityLabel={`Open ${l.title}`}
                style={({ hovered, pressed }) => [styles.card, styles.linkCard, { flexBasis: linkBasis }, (hovered || pressed) && styles.cardHover]}>
                <IconTile icon={l.icon} tone={l.tone} size={40} />
                <View style={{ flex: 1, marginLeft: 12, minWidth: 0 }}>
                  <Text style={styles.linkTitle} numberOfLines={1}>{l.title}</Text>
                  <Text style={styles.linkCaption} numberOfLines={1}>{l.caption}</Text>
                </View>
                {!isCompact ? <Ionicons name="chevron-forward" size={16} color={INK.faint} /> : null}
              </Pressable>
            ))}
          </View>

          <Card style={{ marginTop: 16 }}>
            <CardHeader title="More services" subtitle="Campus life, support and account" />
            <View style={styles.chips}>
              {MORE_LINKS.map((l) => (
                <Pressable
                  key={l.route}
                  onPress={() => go(l.route)}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${l.title}`}
                  style={({ hovered, pressed }) => [styles.chip, (hovered || pressed) && styles.chipHover]}>
                  <Ionicons name={l.icon} size={15} color={INK.body} />
                  <Text style={styles.chipText}>{l.title}</Text>
                </Pressable>
              ))}
            </View>
          </Card>

          <Text style={styles.footer}>Reportify · Last updated {now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</Text>
        </View>
      </ScrollView>

      {/* Notifications sheet */}
      <Modal visible={showNotifications} animationType="fade" transparent onRequestClose={() => setShowNotifications(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowNotifications(false)}>
          <Pressable style={[styles.modalSheet, !isCompact && styles.modalSheetWide]} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Notifications</Text>
                <Text style={styles.cardSubtitle}>{vm.unreadCount ? `${vm.unreadCount} unread` : 'All caught up'}</Text>
              </View>
              <Pressable
                onPress={() => setShowNotifications(false)}
                accessibilityRole="button"
                accessibilityLabel="Close notifications"
                style={({ hovered }) => [styles.closeButton, hovered && { backgroundColor: INK.lineSoft }]}>
                <Ionicons name="close" size={20} color={INK.body} />
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 480 }}>
              {vm.notifications.length ? (
                vm.notifications.map((n, i) => (
                  <NotificationRow key={n.id || i} n={n} now={now} last={i === vm.notifications.length - 1} />
                ))
              ) : (
                <EmptyState icon="notifications-off-outline" title="No notifications" message="Grade updates and announcements will show up here." />
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

// ---------------------------------------------------------------- styles

const shadow = {
  shadowColor: '#0f172a',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 3,
  elevation: 1,
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: INK.canvas },
  scroll: { padding: 24, paddingBottom: 40 },
  container: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: INK.canvas },
  centeredText: { marginTop: 12, fontSize: 14, color: INK.muted },

  // hero
  hero: { borderRadius: 20, padding: 24, overflow: 'hidden' },
  heroRow: { flexDirection: 'row', alignItems: 'center' },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  heroDate: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '600', letterSpacing: 1.2, flexShrink: 1 },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroIconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  heroIconButtonActive: { backgroundColor: 'rgba(255,255,255,0.22)' },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#1e3a8a',
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)' },
  avatarFallback: { backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  heroTitle: { color: '#fff', fontSize: 30, fontWeight: '700', letterSpacing: -0.5 },
  heroSubtitle: { color: 'rgba(255,255,255,0.82)', fontSize: 15, marginTop: 6, lineHeight: 22 },
  heroMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  heroChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  heroChipText: { color: '#fff', fontSize: 12, fontWeight: '500' },
  heroStanding: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 32,
    paddingLeft: 32,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255,255,255,0.18)',
  },
  heroStandingCompact: {
    marginLeft: 0,
    paddingLeft: 0,
    borderLeftWidth: 0,
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
    alignSelf: 'stretch',
  },
  ringValue: { color: '#fff', fontSize: 26, fontWeight: '700' },
  ringLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 10, marginTop: -2 },
  heroStandingLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '500' },
  heroStandingValue: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 2 },
  heroStandingCaption: { color: 'rgba(255,255,255,0.82)', fontSize: 13, marginTop: 2 },

  // layout
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 16 },
  columns: { flexDirection: 'row', gap: 16, marginTop: 16, alignItems: 'flex-start' },
  mainCol: { flex: 2, gap: 16, minWidth: 0 },
  sideCol: { flex: 1, gap: 16, minWidth: 0 },
  stack: { gap: 16, marginTop: 16 },

  // card
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: INK.line,
    ...shadow,
  },
  cardHover: { borderColor: '#bfdbfe', shadowOpacity: 0.1, shadowRadius: 8 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: INK.strong },
  cardSubtitle: { fontSize: 13, color: INK.muted, marginTop: 2 },
  linkButton: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  linkButtonActive: { backgroundColor: COLORS.blue50 },
  linkButtonText: { fontSize: 13, fontWeight: '600', color: COLORS.primary },

  // kpi
  kpi: { flexGrow: 1, minWidth: 150, padding: 18 },
  kpiTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kpiLabel: { fontSize: 13, fontWeight: '600', color: INK.muted },
  kpiValueRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 10, marginBottom: 10 },
  kpiValue: { fontSize: 30, fontWeight: '700', color: INK.strong, letterSpacing: -0.5 },
  kpiUnit: { fontSize: 14, fontWeight: '600', color: INK.faint, marginLeft: 2 },
  kpiCaption: { fontSize: 12, color: INK.muted, marginTop: 10 },

  // primitives
  progressTrack: { backgroundColor: INK.lineSoft, overflow: 'hidden', width: '100%' },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, alignSelf: 'flex-start' },
  pillText: { fontSize: 12, fontWeight: '700' },
  iconTile: { alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingVertical: 20, paddingHorizontal: 12 },
  emptyIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: INK.lineSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: { fontSize: 14, fontWeight: '600', color: INK.strong, textAlign: 'center' },
  emptyMessage: { fontSize: 13, color: INK.muted, marginTop: 4, textAlign: 'center', maxWidth: 280 },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  primaryButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  // rows
  rowDivider: { borderBottomWidth: 1, borderBottomColor: INK.lineSoft },
  rowHover: { backgroundColor: '#f8fafc' },
  tableHead: { flexDirection: 'row', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: INK.line },
  tableHeadText: { fontSize: 11, fontWeight: '600', color: INK.faint, textTransform: 'uppercase', letterSpacing: 0.6 },
  courseRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 4, borderRadius: 8 },
  courseCode: {
    width: 64,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.blue50,
    borderWidth: 1,
    borderColor: COLORS.blue100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  courseCodeText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  courseName: { fontSize: 14, fontWeight: '600', color: INK.strong },
  courseMeta: { fontSize: 12, color: INK.muted, marginTop: 2 },
  courseProgress: { width: 160, paddingHorizontal: 12 },
  courseProgressText: { fontSize: 11, color: INK.faint, marginTop: 6 },
  courseScore: { width: 84, alignItems: 'flex-end', gap: 4, marginLeft: 12 },
  courseScoreValue: { fontSize: 15, fontWeight: '700', color: INK.strong },

  listRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4, borderRadius: 8 },
  listTitle: { fontSize: 14, fontWeight: '600', color: INK.strong },
  listSubtitle: { fontSize: 12, color: INK.muted, marginTop: 2, lineHeight: 17 },
  listTime: { fontSize: 11, color: INK.faint, marginTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, marginLeft: 8 },
  inlineMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },

  // schedule
  weekStrip: { flexDirection: 'row', gap: 6, marginBottom: 16 },
  weekDay: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: INK.lineSoft,
  },
  weekDayToday: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  weekDayName: { fontSize: 11, fontWeight: '600', color: INK.muted, textTransform: 'uppercase' },
  weekDayCount: { fontSize: 18, fontWeight: '700', color: INK.strong, marginTop: 2 },
  weekDayUnit: { fontSize: 9, color: INK.faint },
  weekDayTextToday: { color: '#fff' },
  scheduleNote: { fontSize: 12, color: INK.muted, marginBottom: 10 },
  scheduleHeading: { fontSize: 12, fontWeight: '700', color: INK.body, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  timelineRow: { flexDirection: 'row' },
  timelineRail: { width: 18, alignItems: 'center' },
  timelineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary, marginTop: 4, borderWidth: 2, borderColor: COLORS.blue100 },
  timelineLine: { flex: 1, width: 2, backgroundColor: INK.line, marginVertical: 2 },
  timelineBody: { flex: 1, paddingLeft: 10, paddingBottom: 14, minWidth: 0 },
  timelineTime: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  timelineTitle: { fontSize: 14, fontWeight: '600', color: INK.strong, marginTop: 2 },
  timelineRoom: { fontSize: 12, color: INK.muted },

  // assessments
  assessmentRow: { marginBottom: 16 },
  assessmentLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  assessmentLabel: { fontSize: 13, fontWeight: '600', color: INK.body },
  assessmentValue: { fontSize: 13, fontWeight: '700' },
  assessmentCount: { fontSize: 11, color: INK.faint, marginTop: 6 },
  insightRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 },
  insight: { flex: 1, minWidth: 180, flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12 },
  insightLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  insightValue: { fontSize: 13, fontWeight: '600', color: INK.strong, marginTop: 2 },

  // quick access
  sectionHeading: { marginTop: 28 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: INK.strong },
  sectionSubtitle: { fontSize: 13, color: INK.muted, marginTop: 2 },
  linkCard: { flexGrow: 1, minWidth: 150, flexDirection: 'row', alignItems: 'center', padding: 16 },
  linkTitle: { fontSize: 14, fontWeight: '600', color: INK.strong },
  linkCaption: { fontSize: 12, color: INK.muted, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: INK.line,
    backgroundColor: '#fff',
  },
  chipHover: { backgroundColor: COLORS.blue50, borderColor: '#bfdbfe' },
  chipText: { fontSize: 13, fontWeight: '500', color: INK.body },
  footer: { textAlign: 'center', fontSize: 12, color: INK.faint, marginTop: 28 },

  // modal
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '85%' },
  modalSheetWide: { alignSelf: 'center', width: 480, borderRadius: 20, marginBottom: 'auto', marginTop: 'auto' },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    marginBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: INK.line,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: INK.strong },
  closeButton: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});

export default StudentDashboard;

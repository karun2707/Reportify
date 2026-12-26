// ============================================
// STANDARD PAGE HEADER COMPONENT
// Professional, Consistent, Accessible
// ============================================

import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import COLORS, { BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../../constants/Colors';

/**
 * Standard Page Header Component
 * Provides consistent header across all pages
 */
export const PageHeader = ({ 
  title, 
  subtitle,
  onBack, 
  showBack = false,
  rightAction,
  rightActionIcon,
  backgroundColor = COLORS.white,
  style 
}) => {
  return (
    <View style={[
      styles.headerContainer, 
      { backgroundColor },
      style
    ]}>
      <View style={styles.headerContent}>
        {/* Left Section - Back Button + Title */}
        <View style={styles.leftSection}>
          {showBack && onBack && (
            <TouchableOpacity 
              onPress={onBack}
              style={styles.backButton}
              accessibilityLabel="Go back"
              accessibilityRole="button"
            >
              <Ionicons name="chevron-back" size={24} color={COLORS.primary} />
            </TouchableOpacity>
          )}
          
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
            {subtitle && (
              <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text>
            )}
          </View>
        </View>

        {/* Right Section - Action Button */}
        {rightAction && (
          <TouchableOpacity 
            onPress={rightAction}
            style={styles.rightActionButton}
            accessibilityLabel="Action"
            accessibilityRole="button"
          >
            {rightActionIcon ? rightActionIcon : (
              <Ionicons name="add" size={24} color={COLORS.primary} />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

/**
 * Dashboard Header Component
 * Enhanced header for dashboard pages with stats
 */
export const DashboardHeader = ({ 
  greeting,
  userName,
  role,
  avatarUrl,
  notificationCount = 0,
  onNotificationPress,
  onProfilePress,
  backgroundColor = COLORS.white,
  style 
}) => {
  return (
    <View style={[
      styles.dashboardHeader, 
      { backgroundColor },
      style
    ]}>
      {/* Top Bar */}
      <View style={styles.dashboardTopBar}>
        <View style={styles.logoSection}>
          <Image 
            source={require('../../assets/images/icon.png')} 
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.actionSection}>
          <TouchableOpacity 
            style={styles.notificationButton}
            onPress={onNotificationPress}
            accessibilityLabel={`Notifications, ${notificationCount} unread`}
            accessibilityRole="button"
          >
            <Ionicons name="notifications-outline" size={24} color={COLORS.gray600} />
            {notificationCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{notificationCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={onProfilePress}
            accessibilityLabel="Profile settings"
            accessibilityRole="button"
          >
            {avatarUrl ? (
              <View style={styles.avatar}>
                <Ionicons name="person-circle" size={40} color={COLORS.primary} />
              </View>
            ) : (
              <View style={styles.avatar}>
                <Ionicons name="person-circle-outline" size={40} color={COLORS.gray400} />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Welcome Message */}
      <View style={styles.welcomeSection}>
        <Text style={styles.greetingText}>{greeting}</Text>
        <Text style={styles.userNameText}>{userName}</Text>
        {role && (
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{role}</Text>
          </View>
        )}
      </View>
    </View>
  );
};

/**
 * Simple Header Component
 * Minimal header for basic pages
 */
export const SimpleHeader = ({ 
  title, 
  onBack,
  style 
}) => {
  return (
    <View style={[styles.simpleHeader, style]}>
      <View style={styles.simpleHeaderContent}>
        {onBack && (
          <TouchableOpacity 
            onPress={onBack}
            style={styles.simpleBackButton}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
        )}
        <Text style={styles.simpleTitle}>{title}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Standard Page Header
  headerContainer: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    padding: SPACING.sm,
    marginRight: SPACING.xs,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  rightActionButton: {
    padding: SPACING.sm,
  },

  // Dashboard Header
  dashboardHeader: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dashboardTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoImage: {
    width: 40,
    height: 40,
    marginRight: SPACING.sm,
  },
  actionSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationButton: {
    marginRight: SPACING.md,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xs,
  },
  badgeText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.white,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeSection: {
    // Additional welcome section styling
  },
  greetingText: {
    fontSize: TYPOGRAPHY.sizes.base,
    color: COLORS.textSecondary,
  },
  userNameText: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.text,
    marginTop: SPACING.xs,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.primaryLightest,
    borderRadius: BORDER_RADIUS.full,
    marginTop: SPACING.sm,
  },
  roleText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weights.semibold,
  },

  // Simple Header
  simpleHeader: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  simpleHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  simpleBackButton: {
    padding: SPACING.sm,
    marginRight: SPACING.sm,
  },
  simpleTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.text,
  },
});

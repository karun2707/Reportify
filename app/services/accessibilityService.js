// Accessibility service for Reportify application
import { AccessibilityInfo, Alert, Platform } from 'react-native';

export const accessibilityService = {
  // Check if screen reader is enabled
  isScreenReaderEnabled: async () => {
    try {
      return await AccessibilityInfo.isScreenReaderEnabled();
    } catch (error) {
      console.warn('Error checking screen reader status:', error);
      return false;
    }
  },

  // Announce message to screen reader
  announceForAccessibility: (message) => {
    try {
      AccessibilityInfo.announceForAccessibility(message);
    } catch (error) {
      console.warn('Error announcing message:', error);
    }
  },

  // Set accessibility focus on a component
  setAccessibilityFocus: (ref) => {
    try {
      if (ref && ref.current) {
        // Delay focus setting for screen readers
        setTimeout(() => {
          ref.current.focus();
        }, 100);
      }
    } catch (error) {
      console.warn('Error setting accessibility focus:', error);
    }
  },

  // Create accessibility label for user roles
  getUserRoleLabel: (role) => {
    switch (role) {
      case 'student':
        return 'Student user';
      case 'teacher':
        return 'Teacher user';
      case 'admin':
        return 'Administrator user';
      default:
        return 'User';
    }
  },

  // Create accessibility label for grades
  getGradeAccessibilityLabel: (grade, maxGrade = 100) => {
    if (grade === null || grade === undefined) {
      return 'No grade assigned';
    }
    const percentage = Math.round((grade / maxGrade) * 100);
    return `${grade} out of ${maxGrade}, ${percentage}%`;
  },

  // Create accessibility label for attendance
  getAttendanceAccessibilityLabel: (attended, total) => {
    if (total === 0) {
      return 'No attendance records';
    }
    const percentage = Math.round((attended / total) * 100);
    return `${attended} out of ${total} classes attended, ${percentage}% attendance`;
  },

  // Create accessibility label for performance
  getPerformanceAccessibilityLabel: (performances) => {
    if (!performances || performances.length === 0) {
      return 'No performance data available';
    }
    
    const totalGrades = performances.length;
    const avgGrade = performances.reduce((sum, perf) => {
      const grades = [
        perf.cat1, perf.cat2, perf.cat3,
        perf.assignment1, perf.assignment2,
        perf.quiz1, perf.quiz2
      ].filter(g => g !== null && g !== undefined);
      
      if (grades.length === 0) return sum;
      const avg = grades.reduce((s, g) => s + g, 0) / grades.length;
      return sum + avg;
    }, 0) / totalGrades;
    
    return `Performance data for ${totalGrades} courses, average grade ${Math.round(avgGrade)}%`;
  },

  // Create accessibility label for messages
  getMessageAccessibilityLabel: (message, isGroupMessage = false) => {
    const sender = message.senderName || 'Unknown sender';
    const time = message.time || 'Unknown time';
    const type = isGroupMessage ? 'group message' : 'message';
    
    return `New ${type} from ${sender}, subject: ${message.subject}, sent ${time}`;
  },

  // Create accessibility label for courses
  getCourseAccessibilityLabel: (course) => {
    const code = course.code || 'Unknown code';
    const name = course.name || 'Unknown course';
    const schedule = course.schedule || 'No schedule';
    const room = course.room || 'No room';
    
    return `${code}: ${name}, scheduled ${schedule} in room ${room}`;
  },

  // Create accessibility label for notifications
  getNotificationAccessibilityLabel: (notification) => {
    const type = notification.type || 'notification';
    const title = notification.title || 'New notification';
    const time = notification.time || 'Unknown time';
    
    return `New ${type}: ${title}, received ${time}`;
  },

  // Enhanced accessibility labels for form elements
  getFormAccessibilityLabel: (fieldName, fieldType, isRequired = false) => {
    const requiredText = isRequired ? 'required' : 'optional';
    return `${fieldName}, ${fieldType}, ${requiredText}`;
  },

  // Enhanced accessibility hints for form elements
  getFormAccessibilityHint: (fieldType, examples = '') => {
    const hints = {
      email: 'Enter your email address, for example: user@example.com',
      password: 'Enter your password, at least 8 characters long',
      text: 'Enter text information',
      number: 'Enter a number value',
      date: 'Select a date',
      picker: 'Select an option from the list'
    };
    
    const baseHint = hints[fieldType] || 'Enter information';
    return examples ? `${baseHint}. Example: ${examples}` : baseHint;
  },

  // High contrast color scheme
  highContrastColors: {
    background: '#000000',
    text: '#FFFFFF',
    primary: '#FFFF00', // Yellow for high contrast
    secondary: '#00FFFF', // Cyan
    accent: '#FF00FF', // Magenta
    border: '#FFFFFF',
    button: '#FFFFFF',
    buttonText: '#000000',
  },

  // Enhanced color schemes for different visual impairments
  colorBlindFriendlyColors: {
    // Deuteranopia (green-blind) friendly
    deuteranopia: {
      primary: '#FFB300', // Vibrant yellow
      secondary: '#803E75', // Strong purple
      accent: '#FF6800', // Vivid orange
    },
    // Protanopia (red-blind) friendly
    protanopia: {
      primary: '#93AA00', // Vivid yellow-green
      secondary: '#006CDA', // Vivid blue
      accent: '#E66100', // Vivid orange
    },
    // Tritanopia (blue-blind) friendly
    tritanopia: {
      primary: '#D35400', // Vivid orange
      secondary: '#386CB0', // Vivid blue
      accent: '#7A3B99', // Vivid purple
    }
  },

  // Toggle high contrast mode
  toggleHighContrastMode: (isEnabled) => {
    // This would typically be handled by state management
    // For now, we'll just announce the change
    const message = isEnabled 
      ? 'High contrast mode enabled' 
      : 'High contrast mode disabled';
    
    accessibilityService.announceForAccessibility(message);
  },

  // Keyboard navigation helper
  keyboardNavigation: {
    // Focus next element
    focusNext: (currentIndex, totalElements) => {
      return (currentIndex + 1) % totalElements;
    },
    
    // Focus previous element
    focusPrevious: (currentIndex, totalElements) => {
      return (currentIndex - 1 + totalElements) % totalElements;
    },
    
    // Focus first element
    focusFirst: () => {
      return 0;
    },
    
    // Focus last element
    focusLast: (totalElements) => {
      return totalElements - 1;
    }
  },

  // Screen reader optimized navigation
  screenReaderNavigation: {
    // Announce navigation changes
    announceNavigation: (screenName) => {
      accessibilityService.announceForAccessibility(`Navigated to ${screenName} screen`);
    },
    
    // Announce list item position
    announceListItemPosition: (current, total) => {
      accessibilityService.announceForAccessibility(`Item ${current} of ${total}`);
    },
    
    // Announce action completion
    announceActionCompletion: (action, success = true) => {
      const message = success 
        ? `${action} completed successfully` 
        : `Failed to ${action}. Please try again`;
      accessibilityService.announceForAccessibility(message);
    }
  },

  // Enhanced focus management for screen readers
  focusManagement: {
    // Set focus with delay for screen readers
    setFocusWithDelay: (ref, delay = 500) => {
      if (ref && ref.current) {
        setTimeout(() => {
          ref.current.focus();
          // Announce focus for screen readers
          if (ref.current.props && ref.current.props.accessibilityLabel) {
            accessibilityService.announceForAccessibility(
              `${ref.current.props.accessibilityLabel} focused`
            );
          }
        }, delay);
      }
    },
    
    // Set focus to error element
    setFocusOnError: (ref, errorMessage) => {
      if (ref && ref.current) {
        accessibilityService.focusManagement.setFocusWithDelay(ref, 100);
        // Announce error for screen readers
        setTimeout(() => {
          accessibilityService.announceForAccessibility(`Error: ${errorMessage}`);
        }, 200);
      }
    }
  },

  // WCAG compliance helpers
  wcagCompliance: {
    // Check color contrast ratio (WCAG AA minimum is 4.5:1)
    checkContrastRatio: (foregroundColor, backgroundColor) => {
      // Simplified contrast calculation
      // In a real implementation, this would use proper luminance calculations
      const getLuminance = (hex) => {
        const r = parseInt(hex.substr(1, 2), 16) / 255;
        const g = parseInt(hex.substr(3, 2), 16) / 255;
        const b = parseInt(hex.substr(5, 2), 16) / 255;
        
        const sRGB = [r, g, b].map((c) => {
          if (c <= 0.03928) {
            return c / 12.92;
          }
          return Math.pow((c + 0.055) / 1.055, 2.4);
        });
        
        return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
      };
      
      try {
        const fgLuminance = getLuminance(foregroundColor);
        const bgLuminance = getLuminance(backgroundColor);
        const ratio = (Math.max(fgLuminance, bgLuminance) + 0.05) / 
                     (Math.min(fgLuminance, bgLuminance) + 0.05);
        
        return {
          ratio: ratio,
          passesAA: ratio >= 4.5,
          passesAAA: ratio >= 7.0
        };
      } catch (error) {
        console.warn('Error calculating contrast ratio:', error);
        return { ratio: 0, passesAA: false, passesAAA: false };
      }
    },
    
    // Generate accessible font sizes
    getAccessibleFontSize: (baseSize, scale = 'normal') => {
      const scales = {
        small: baseSize * 0.875,
        normal: baseSize,
        large: baseSize * 1.125,
        extraLarge: baseSize * 1.25,
        huge: baseSize * 1.5
      };
      
      return scales[scale] || baseSize;
    },
    
    // Check if text is readable based on size and contrast
    isTextReadable: (fontSize, contrastRatio, fontWeight = 400) => {
      // WCAG guidelines for text size and contrast
      if (fontSize >= 18 || (fontSize >= 14 && (fontWeight === 'bold' || Number(fontWeight) >= 700))) {
        return contrastRatio >= 3.0; // Large text minimum
      }
      return contrastRatio >= 4.5; // Normal text minimum
    }
  },

  // Show accessibility settings alert
  showAccessibilitySettings: () => {
    Alert.alert(
      'Accessibility Settings',
      'Adjust accessibility settings for better experience',
      [
        {
          text: 'High Contrast Mode',
          onPress: () => accessibilityService.toggleHighContrastMode(true)
        },
        {
          text: 'Screen Reader Guide',
          onPress: () => accessibilityService.announceForAccessibility(
            'Navigate using swipe gestures. Double tap to select. Two finger scroll to navigate lists.'
          )
        },
        {
          text: 'Cancel',
          style: 'cancel'
        }
      ]
    );
  },

  // Enhanced accessibility status checker
  getAccessibilityStatus: async () => {
    try {
      const screenReaderEnabled = await accessibilityService.isScreenReaderEnabled();
      const isBoldTextEnabled = await AccessibilityInfo.isBoldTextEnabled();
      const isGrayscaleEnabled = await AccessibilityInfo.isGrayscaleEnabled();
      const isInvertColorsEnabled = await AccessibilityInfo.isInvertColorsEnabled();
      const isReduceTransparencyEnabled = await AccessibilityInfo.isReduceTransparencyEnabled();
      const isReduceMotionEnabled = await AccessibilityInfo.isReduceMotionEnabled();
      
      return {
        screenReaderEnabled,
        boldTextEnabled: isBoldTextEnabled,
        grayscaleEnabled: isGrayscaleEnabled,
        invertColorsEnabled: isInvertColorsEnabled,
        reduceTransparencyEnabled: isReduceTransparencyEnabled,
        reduceMotionEnabled: isReduceMotionEnabled,
        platform: Platform.OS
      };
    } catch (error) {
      console.warn('Error getting accessibility status:', error);
      return {
        screenReaderEnabled: false,
        boldTextEnabled: false,
        grayscaleEnabled: false,
        invertColorsEnabled: false,
        reduceTransparencyEnabled: false,
        reduceMotionEnabled: false,
        platform: Platform.OS
      };
    }
  },

  // Announce important changes for screen readers
  announceImportantChange: (message, priority = 'polite') => {
    // For React Native, we use the standard announce function
    // In web applications, this would use aria-live regions
    accessibilityService.announceForAccessibility(message);
  }
};

export default accessibilityService;
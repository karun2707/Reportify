import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useAccessibility } from '../hooks/useAccessibility';
import { accessibilityService } from '../services/accessibilityService';

const COLORS = {
  primary: '#374151',
  accent: '#f97316',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray600: '#475569',
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  red600: '#dc2626',
};

const AccessibilitySettingsScreen = () => {
  const {
    screenReaderEnabled,
    boldTextEnabled,
    grayscaleEnabled,
    invertColorsEnabled,
    reduceTransparencyEnabled,
    reduceMotionEnabled,
    prefersCrossFadeTransitions,
    getAccessibilityStatus,
    getAccessibleFontSize,
    checkContrastRatio
  } = useAccessibility();

  const [highContrastMode, setHighContrastMode] = useState(false);
  const [fontSizeScale, setFontSizeScale] = useState('normal');
  const [colorScheme, setColorScheme] = useState('default');

  useEffect(() => {
    // Sync with system high contrast settings
    setHighContrastMode(grayscaleEnabled || invertColorsEnabled);
  }, [grayscaleEnabled, invertColorsEnabled]);

  const handleTestAnnouncement = () => {
    accessibilityService.announceForAccessibility(
      'This is a test announcement for screen readers. You can adjust accessibility settings in this screen.'
    );
  };

  const handleScreenReaderGuide = () => {
    Alert.alert(
      'Screen Reader Guide',
      'Navigation Tips:\n\n' +
      '• Swipe left or right to move between elements\n' +
      '• Double tap to activate selected element\n' +
      '• Two-finger swipe to scroll lists\n' +
      '• Three-finger swipe to switch tabs\n' +
      '• Pinch with three fingers to zoom in or out',
      [{ text: 'OK' }]
    );
  };

  const fontSizeOptions = [
    { label: 'Small', value: 'small' },
    { label: 'Normal', value: 'normal' },
    { label: 'Large', value: 'large' },
    { label: 'Extra Large', value: 'extraLarge' },
    { label: 'Huge', value: 'huge' }
  ];

  const colorSchemes = [
    { label: 'Default', value: 'default' },
    { label: 'High Contrast', value: 'highContrast' },
    { label: 'Deuteranopia (Green-Blind)', value: 'deuteranopia' },
    { label: 'Protanopia (Red-Blind)', value: 'protanopia' },
    { label: 'Tritanopia (Blue-Blind)', value: 'tritanopia' }
  ];

  const renderContrastCheck = () => {
    const contrastResult = checkContrastRatio('#000000', '#FFFFFF');
    return (
      <View style={styles.contrastCheckContainer}>
        <Text style={styles.settingText}>Contrast Ratio: {contrastResult.ratio.toFixed(2)}:1</Text>
        <Text style={[
          styles.contrastStatus,
          contrastResult.passesAA ? styles.passStatus : styles.failStatus
        ]}>
          {contrastResult.passesAA ? '✓ WCAG AA Compliant' : '✗ WCAG AA Not Compliant'}
        </Text>
        {contrastResult.passesAA && (
          <Text style={[
            styles.contrastStatus,
            contrastResult.passesAAA ? styles.passStatus : styles.partialStatus
          ]}>
            {contrastResult.passesAAA ? '✓ WCAG AAA Compliant' : '~ WCAG AAA Not Compliant'}
          </Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Accessibility Settings',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Screen Reader Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Screen Reader</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Screen Reader Enabled</Text>
              <Text style={styles.settingDescription}>
                {screenReaderEnabled 
                  ? 'Screen reader is currently active' 
                  : 'Screen reader is not active'}
              </Text>
            </View>
            <Switch
              value={screenReaderEnabled}
              disabled={true} // System setting, cannot be changed from app
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={screenReaderEnabled ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.buttonContainer}>
            <Text style={styles.button} onPress={handleScreenReaderGuide}>
              Screen Reader Guide
            </Text>
            <Text style={styles.button} onPress={handleTestAnnouncement}>
              Test Announcement
            </Text>
          </View>
        </View>

        {/* Display Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Display</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Bold Text</Text>
              <Text style={styles.settingDescription}>
                Make text bold for better readability
              </Text>
            </View>
            <Switch
              value={boldTextEnabled}
              disabled={true} // System setting
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={boldTextEnabled ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Grayscale</Text>
              <Text style={styles.settingDescription}>
                Display content in grayscale
              </Text>
            </View>
            <Switch
              value={grayscaleEnabled}
              disabled={true} // System setting
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={grayscaleEnabled ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Invert Colors</Text>
              <Text style={styles.settingDescription}>
                Invert display colors
              </Text>
            </View>
            <Switch
              value={invertColorsEnabled}
              disabled={true} // System setting
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={invertColorsEnabled ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>High Contrast Mode</Text>
              <Text style={styles.settingDescription}>
                {highContrastMode 
                  ? 'High contrast is enabled' 
                  : 'Enable for better visibility'}
              </Text>
            </View>
            <Switch
              value={highContrastMode}
              onValueChange={(value) => {
                setHighContrastMode(value);
                accessibilityService.toggleHighContrastMode(value);
              }}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={highContrastMode ? COLORS.green600 : COLORS.gray400}
            />
          </View>
        </View>

        {/* Motion & Transparency */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Motion & Transparency</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Reduce Motion</Text>
              <Text style={styles.settingDescription}>
                Minimize animations and motion effects
              </Text>
            </View>
            <Switch
              value={reduceMotionEnabled}
              disabled={true} // System setting
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={reduceMotionEnabled ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Reduce Transparency</Text>
              <Text style={styles.settingDescription}>
                Reduce visual effects and transparency
              </Text>
            </View>
            <Switch
              value={reduceTransparencyEnabled}
              disabled={true} // System setting
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={reduceTransparencyEnabled ? COLORS.green600 : COLORS.gray400}
            />
          </View>
        </View>

        {/* Text Size */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Text Size</Text>
          <Text style={styles.settingDescription}>
            Adjust text size for better readability
          </Text>
          
          {fontSizeOptions.map((option) => (
            <View key={option.value} style={styles.radioItem}>
              <Text style={styles.settingText}>{option.label}</Text>
              <Switch
                value={fontSizeScale === option.value}
                onValueChange={(value) => {
                  if (value) setFontSizeScale(option.value);
                }}
                trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
                thumbColor={fontSizeScale === option.value ? COLORS.green600 : COLORS.gray400}
              />
            </View>
          ))}
          
          <View style={styles.fontSizePreview}>
            <Text style={[
              styles.previewText,
              { fontSize: getAccessibleFontSize(16, fontSizeScale) }
            ]}>
              This is a preview of the selected text size
            </Text>
          </View>
        </View>

        {/* Color Scheme */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Color Scheme</Text>
          <Text style={styles.settingDescription}>
            Choose a color scheme that works best for you
          </Text>
          
          {colorSchemes.map((scheme) => (
            <View key={scheme.value} style={styles.radioItem}>
              <Text style={styles.settingText}>{scheme.label}</Text>
              <Switch
                value={colorScheme === scheme.value}
                onValueChange={(value) => {
                  if (value) setColorScheme(scheme.value);
                }}
                trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
                thumbColor={colorScheme === scheme.value ? COLORS.green600 : COLORS.gray400}
              />
            </View>
          ))}
        </View>

        {/* Contrast Check */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contrast Check</Text>
          <Text style={styles.settingDescription}>
            Current text and background contrast ratio
          </Text>
          
          {renderContrastCheck()}
        </View>

        {/* Platform Specific Information */}
        {Platform.OS === 'ios' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>iOS Specific</Text>
            
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Text style={styles.settingText}>Prefers Cross-Fade Transitions</Text>
                <Text style={styles.settingDescription}>
                  {prefersCrossFadeTransitions 
                    ? 'Cross-fade transitions preferred' 
                    : 'Standard transitions preferred'}
                </Text>
              </View>
              <Switch
                value={prefersCrossFadeTransitions}
                disabled={true} // System setting
                trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
                thumbColor={prefersCrossFadeTransitions ? COLORS.green600 : COLORS.gray400}
              />
            </View>
          </View>
        )}

        {/* Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Accessibility</Text>
          
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              Reportify is designed to be accessible to all users. These settings 
              help customize your experience based on your needs.
            </Text>
            <Text style={styles.infoText}>
              For more information about accessibility features, please contact 
              our support team at accessibility@reportify.com
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
    paddingLeft: 4,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  radioItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  settingLeft: {
    flex: 1,
    marginRight: 12,
  },
  settingText: {
    fontSize: 16,
    color: COLORS.gray900,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  button: {
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    textAlign: 'center',
    flex: 1,
    marginHorizontal: 4,
  },
  fontSizePreview: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  previewText: {
    color: COLORS.gray900,
    textAlign: 'center',
  },
  contrastCheckContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  contrastStatus: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  passStatus: {
    color: COLORS.green600,
  },
  failStatus: {
    color: COLORS.red600,
  },
  partialStatus: {
    color: COLORS.orange100,
  },
  infoBox: {
    backgroundColor: COLORS.blue100,
    borderRadius: 12,
    padding: 16,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.gray900,
    lineHeight: 20,
    marginBottom: 8,
  },
});

export default AccessibilitySettingsScreen;
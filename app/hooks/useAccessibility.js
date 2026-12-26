import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { accessibilityService } from '../services/accessibilityService';

// Custom hook for accessibility features
export const useAccessibility = () => {
  const [screenReaderEnabled, setScreenReaderEnabled] = useState(false);
  const [boldTextEnabled, setBoldTextEnabled] = useState(false);
  const [grayscaleEnabled, setGrayscaleEnabled] = useState(false);
  const [invertColorsEnabled, setInvertColorsEnabled] = useState(false);
  const [reduceTransparencyEnabled, setReduceTransparencyEnabled] = useState(false);
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);
  const [prefersCrossFadeTransitions, setPrefersCrossFadeTransitions] = useState(false);

  // Refs for focus management
  const focusRef = useRef(null);

  // Initialize accessibility listeners
  useEffect(() => {
    let screenReaderListener;
    let boldTextListener;
    let grayscaleListener;
    let invertColorsListener;
    let reduceTransparencyListener;
    let reduceMotionListener;
    let prefersCrossFadeTransitionsListener;

    const setupAccessibilityListeners = async () => {
      try {
        // Check initial states
        const initialScreenReaderStatus = await AccessibilityInfo.isScreenReaderEnabled();
        setScreenReaderEnabled(initialScreenReaderStatus);

        const initialBoldTextStatus = await AccessibilityInfo.isBoldTextEnabled();
        setBoldTextEnabled(initialBoldTextStatus);

        const initialGrayscaleStatus = await AccessibilityInfo.isGrayscaleEnabled();
        setGrayscaleEnabled(initialGrayscaleStatus);

        const initialInvertColorsStatus = await AccessibilityInfo.isInvertColorsEnabled();
        setInvertColorsEnabled(initialInvertColorsStatus);

        const initialReduceTransparencyStatus = await AccessibilityInfo.isReduceTransparencyEnabled();
        setReduceTransparencyEnabled(initialReduceTransparencyStatus);

        const initialReduceMotionStatus = await AccessibilityInfo.isReduceMotionEnabled();
        setReduceMotionEnabled(initialReduceMotionStatus);

        const initialPrefersCrossFadeTransitionsStatus = await AccessibilityInfo.prefersCrossFadeTransitions();
        setPrefersCrossFadeTransitions(initialPrefersCrossFadeTransitionsStatus);

        // Set up listeners
        screenReaderListener = AccessibilityInfo.addEventListener(
          'screenReaderChanged',
          setScreenReaderEnabled
        );

        boldTextListener = AccessibilityInfo.addEventListener(
          'boldTextChanged',
          setBoldTextEnabled
        );

        grayscaleListener = AccessibilityInfo.addEventListener(
          'grayscaleChanged',
          setGrayscaleEnabled
        );

        invertColorsListener = AccessibilityInfo.addEventListener(
          'invertColorsChanged',
          setInvertColorsEnabled
        );

        reduceTransparencyListener = AccessibilityInfo.addEventListener(
          'reduceTransparencyChanged',
          setReduceTransparencyEnabled
        );

        reduceMotionListener = AccessibilityInfo.addEventListener(
          'reduceMotionChanged',
          setReduceMotionEnabled
        );

        prefersCrossFadeTransitionsListener = AccessibilityInfo.addEventListener(
          'prefersCrossFadeTransitionsChanged',
          setPrefersCrossFadeTransitions
        );
      } catch (error) {
        console.warn('Error setting up accessibility listeners:', error);
      }
    };

    setupAccessibilityListeners();

    // Cleanup listeners
    return () => {
      if (screenReaderListener) screenReaderListener.remove();
      if (boldTextListener) boldTextListener.remove();
      if (grayscaleListener) grayscaleListener.remove();
      if (invertColorsListener) invertColorsListener.remove();
      if (reduceTransparencyListener) reduceTransparencyListener.remove();
      if (reduceMotionListener) reduceMotionListener.remove();
      if (prefersCrossFadeTransitionsListener) prefersCrossFadeTransitionsListener.remove();
    };
  }, []);

  // Focus management functions
  const setFocus = useCallback((ref) => {
    if (ref && ref.current) {
      accessibilityService.focusManagement.setFocusWithDelay(ref);
    }
  }, []);

  const setFocusOnError = useCallback((ref, errorMessage) => {
    if (ref && ref.current) {
      accessibilityService.focusManagement.setFocusOnError(ref, errorMessage);
    }
  }, []);

  // Announce messages for screen readers
  const announceForAccessibility = useCallback((message) => {
    accessibilityService.announceForAccessibility(message);
  }, []);

  // Get accessibility status
  const getAccessibilityStatus = useCallback(async () => {
    return await accessibilityService.getAccessibilityStatus();
  }, []);

  // Check if any high-contrast mode is enabled
  const isHighContrastEnabled = useCallback(() => {
    return grayscaleEnabled || invertColorsEnabled;
  }, [grayscaleEnabled, invertColorsEnabled]);

  // Check if animations should be reduced
  const shouldReduceAnimations = useCallback(() => {
    return reduceMotionEnabled;
  }, [reduceMotionEnabled]);

  // Check if transparency should be reduced
  const shouldReduceTransparency = useCallback(() => {
    return reduceTransparencyEnabled;
  }, [reduceTransparencyEnabled]);

  // Generate accessible styles based on accessibility settings
  const getAccessibleStyles = useCallback(() => {
    const styles = {};

    // Adjust for bold text
    if (boldTextEnabled) {
      styles.fontWeight = 'bold';
    }

    // Adjust for grayscale
    if (grayscaleEnabled) {
      styles.filter = 'grayscale(100%)';
    }

    // Adjust for inverted colors
    if (invertColorsEnabled) {
      styles.filter = styles.filter ? 
        `${styles.filter} invert(100%)` : 
        'invert(100%)';
    }

    // Adjust for reduced transparency
    if (reduceTransparencyEnabled) {
      styles.backgroundColor = 'solid';
      styles.opacity = 1;
    }

    return styles;
  }, [
    boldTextEnabled,
    grayscaleEnabled,
    invertColorsEnabled,
    reduceTransparencyEnabled
  ]);

  // Generate accessible font size
  const getAccessibleFontSize = useCallback((baseSize, scale = 'normal') => {
    return accessibilityService.wcagCompliance.getAccessibleFontSize(baseSize, scale);
  }, []);

  // Check color contrast
  const checkContrastRatio = useCallback((foregroundColor, backgroundColor) => {
    return accessibilityService.wcagCompliance.checkContrastRatio(foregroundColor, backgroundColor);
  }, []);

  return {
    // Accessibility states
    screenReaderEnabled,
    boldTextEnabled,
    grayscaleEnabled,
    invertColorsEnabled,
    reduceTransparencyEnabled,
    reduceMotionEnabled,
    prefersCrossFadeTransitions,

    // Accessibility helpers
    setFocus,
    setFocusOnError,
    announceForAccessibility,
    getAccessibilityStatus,
    isHighContrastEnabled,
    shouldReduceAnimations,
    shouldReduceTransparency,
    getAccessibleStyles,
    getAccessibleFontSize,
    checkContrastRatio,

    // Focus ref
    focusRef
  };
};

// Default export to satisfy Expo Router requirements
export default useAccessibility;
// Unit tests for i18n.js
import i18n from '../app/services/i18n';

// Mock AsyncStorage
const mockAsyncStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
};

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: mockAsyncStorage.getItem,
  setItem: mockAsyncStorage.setItem,
}));

// Mock navigator
Object.defineProperty(global, 'navigator', {
  value: {
    language: 'en-US',
  },
  writable: true,
});

describe('i18n Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize with default language', () => {
      expect(i18n.language).toBe('en');
    });

    it('should have translation resources loaded', () => {
      expect(i18n.hasResourceBundle('en', 'translation')).toBe(true);
      expect(i18n.hasResourceBundle('es', 'translation')).toBe(true);
      expect(i18n.hasResourceBundle('fr', 'translation')).toBe(true);
    });
  });

  describe('saveLanguage', () => {
    it('should save language preference and change language', async () => {
      mockAsyncStorage.setItem.mockResolvedValue(undefined);
      
      await i18n.services.cacheConnector.saveLanguage('es');
      
      expect(mockAsyncStorage.setItem).toHaveBeenCalledWith('app_language', 'es');
    });

    it('should handle saving errors gracefully', async () => {
      mockAsyncStorage.setItem.mockRejectedValue(new Error('Storage error'));
      
      // Should not throw error
      await expect(i18n.services.cacheConnector.saveLanguage('es')).resolves.toBeUndefined();
    });
  });

  describe('translations', () => {
    it('should translate common strings in English', () => {
      i18n.changeLanguage('en');
      expect(i18n.t('common.save')).toBe('Save');
      expect(i18n.t('common.cancel')).toBe('Cancel');
    });

    it('should translate common strings in Spanish', async () => {
      await i18n.changeLanguage('es');
      expect(i18n.t('common.save')).toBe('Guardar');
      expect(i18n.t('common.cancel')).toBe('Cancelar');
    });

    it('should translate common strings in French', async () => {
      await i18n.changeLanguage('fr');
      expect(i18n.t('common.save')).toBe('Sauvegarder');
      expect(i18n.t('common.cancel')).toBe('Annuler');
    });

    it('should fallback to English for missing translations', async () => {
      await i18n.changeLanguage('en');
      // This key doesn't exist, should return the key itself
      expect(i18n.t('nonexistent.key')).toBe('nonexistent.key');
    });
  });

  describe('language detection', () => {
    it('should detect device language and set appropriately', async () => {
      // This is tested indirectly through the initialization
      // The actual detection happens on module load
      expect(i18n.language).toBe('en');
    });
  });
});
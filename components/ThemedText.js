import { Text } from 'react-native';

// Import COLORS from the constants directory
import COLORS from '../constants/Colors';

const ThemedText = ({ style, children, type = 'default', ...props }) => {
  const textStyle = [
    styles[type] || styles.default,
    style
  ];

  return (
    <Text style={textStyle} {...props}>
      {children}
    </Text>
  );
};

const styles = {
  default: {
    color: COLORS.text || '#000',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text || '#000',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: 'normal',
    color: COLORS.text || '#000',
  },
  body: {
    fontSize: 16,
    color: COLORS.text || '#000',
  },
  label: {
    fontSize: 14,
    fontWeight: 'normal',
    color: COLORS.text || '#000',
  },
  caption: {
    fontSize: 12,
    color: COLORS.text || '#000',
  },
  link: {
    fontSize: 16,
    color: COLORS.link || '#007AFF',
    textDecorationLine: 'underline',
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text || '#000',
  },
  bold: {
    fontWeight: 'bold',
    color: COLORS.text || '#000',
  },
  monospace: {
    fontFamily: 'monospace',
    color: COLORS.text || '#000',
  },
};

export { ThemedText };

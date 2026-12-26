import { StyleSheet, View } from 'react-native';

// Import COLORS from the constants directory
import COLORS from '../constants/Colors';

const ThemedView = ({ style, children, ...props }) => {
  return (
    <View style={[styles.container, style]} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background || '#f5f5f5',
  },
});

export { ThemedView };

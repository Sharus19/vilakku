import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, frame, lineLimit, minimumScaleFactor } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

// Runs outside the app: everything it needs must come in through props or sit inside this function.
const NextDay = (props, environment) => {
  'widget';
  const dark = environment.colorScheme === 'dark';
  const ink = dark ? '#f8efec' : '#1e1214';
  const family = environment.widgetFamily;
  const count = props.count || 'Open Vilakku';
  const name = props.name || 'to begin';
  if (family === 'accessoryInline') return <Text>{`${name}: ${count}`}</Text>;
  if (family === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" modifiers={[containerBackground('#00000000', 'widget')]}>
        <HStack>
          <Image systemName="flame.fill" size={12} />
          <Text modifiers={[font({ size: 16, weight: 'bold' }), lineLimit(1)]}>{count}</Text>
        </HStack>
        <Text modifiers={[font({ size: 14, weight: 'semibold' }), lineLimit(1), minimumScaleFactor(0.7)]}>{name}</Text>
        {props.step ? <Text modifiers={[font({ size: 12 }), lineLimit(1)]}>{props.step}</Text> : null}
      </VStack>
    );
  }
  return (
    <VStack alignment="leading" modifiers={[frame({ maxWidth: 10000, maxHeight: 10000, alignment: 'leading' }), containerBackground(dark ? '#120a0b' : '#ffffff', 'widget')]}>
      <Image systemName="flame.fill" color="#f5a524" size={props.flame || 20} />
      <Spacer />
      <Text modifiers={[font({ size: 32, weight: 'bold' }), foregroundStyle(ink), lineLimit(1), minimumScaleFactor(0.6)]}>{count}</Text>
      <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle(ink), lineLimit(2), minimumScaleFactor(0.8)]}>{name}</Text>
    </VStack>
  );
};

export default createWidget('NextDay', NextDay, { count: '', name: '', step: '', flame: 20 });

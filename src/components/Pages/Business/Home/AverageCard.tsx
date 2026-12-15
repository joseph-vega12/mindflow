import React, { FC } from 'react';

import { Flex as ChakraFlex, FlexProps as ChakraFlexProps, Text as ChakraText } from '@chakra-ui/react';

import { IconName } from 'types';

import { BaseCard, Icon } from 'components/common';

interface AverageCardProps extends ChakraFlexProps {
  value: string | number;
  description: string;
  color: 'orange' | 'red' | 'blue' | 'teal' | 'gray';
  icon: IconName;
}

export const AverageCard: FC<AverageCardProps> = ({ value, description, color, icon, ...rest }) => {
  return (
    // Phones: smaller type and padding so the 2-up cards keep desktop's proportions (number + 1–2 line label)
    // instead of wrapping into tall blocks. From md up the sizes are the original ones.
    <BaseCard width="100%" background={`${color}.500`} padding={{ base: 3, md: 'md' }} {...rest}>
      <ChakraFlex width="100%" height="100%" gridGap="sm">
        <ChakraFlex flex="2" flexDirection="column">
          <ChakraText fontSize={{ base: 'xl', md: '2xl' }} color="white">
            {value}
          </ChakraText>
          <ChakraText fontSize={{ base: 'sm', md: 'lg' }} lineHeight={{ base: 'short', md: 'base' }} color="white">
            {description}
          </ChakraText>
        </ChakraFlex>
        <ChakraFlex justifyContent="flex-end">
          <Icon color="white" size="sm" name={icon} />
        </ChakraFlex>
      </ChakraFlex>
    </BaseCard>
  );
};

import React, { FC } from 'react';

import { Flex as ChakraFlex, FlexProps as ChakraFlexProps, Text as ChakraText } from '@chakra-ui/react';

import { Property } from 'csstype';

import { IconName } from 'types';

import { BaseCard, Icon } from 'components/common';

interface BusinessAverageCardProps extends ChakraFlexProps {
    value: string | number;
    description: string;
    bgColor: 'white' | 'orange' | 'red' | 'blue' | 'teal' | 'gray';
    color: 'red' | 'blue';
    icon?: IconName;
    columnDirection: Property.FlexDirection;
}
export const BusinessAverageCard: FC<BusinessAverageCardProps> = ({
    value,
    description,
    bgColor,
    color,
    icon,
    columnDirection,
    ...rest
}) => {
    return (
        // Phones: smaller gauge, number and label so each card keeps desktop's layout without the label
        // wrapping to 4 lines. From md up the sizes are the original ones.
        <BaseCard width="100%" background={`${bgColor}`} padding={{ base: 3, md: 'md' }} {...rest}>
            <ChakraFlex width="100%" height="100%" gridGap="sm" justifyContent="space-between">
                {!icon ? (
                    <ChakraFlex direction={columnDirection} textAlign="center">
                        <ChakraText fontSize={{ base: '2xl', md: '3xl' }} fontWeight="bold" color={`${color}.500`}>
                            {value}
                        </ChakraText>
                        <ChakraText fontSize={{ base: 'sm', md: 'lg' }} lineHeight={{ base: 'short', md: 'base' }} fontWeight="normal" color={`${color}.500`}>
                            {description}
                        </ChakraText>
                    </ChakraFlex>
                ) : (
                    <>
                        <ChakraFlex justifyContent="flex-end">
                            <Icon color="white" size="5rem" boxSize={{ base: '3.5rem', md: '5rem' }} name={icon} />
                        </ChakraFlex>
                        <ChakraFlex direction={columnDirection} justifyContent="space-around" alignItems="center">
                            <ChakraText fontSize={{ base: '3xl', md: '4xl' }} fontWeight="bold" color={`${color}.500`}>
                                {value}
                            </ChakraText>
                            <ChakraText fontSize={{ base: 'sm', md: 'lg' }} lineHeight={{ base: 'short', md: 'base' }} fontWeight="normal" color={`${color}.500`} width="50%">
                                {description}
                            </ChakraText>
                        </ChakraFlex>
                    </>
                )}
            </ChakraFlex>
        </BaseCard >
    );
};

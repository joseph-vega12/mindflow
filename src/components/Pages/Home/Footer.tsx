import React, { FC } from 'react';
import { useNavigate } from 'react-router-dom';

import { Box, Button, Divider, Flex, Heading } from '@chakra-ui/react';

import { Icon } from 'components/common';

export const Footer: FC<{}> = ({}) => {
  const navigate = useNavigate();

  return (
    <Box mt={{ base: 6, lg: 10 }} w="100%" minW={0} maxW="100%">
      <Divider borderColor="orange.500" />
      <Flex
        mt={5}
        w="100%"
        minW={0}
        direction={{ base: 'column', md: 'row' }}
        align={{ base: 'stretch', md: 'center' }}
        gap={{ base: 4, md: 5 }}
      >
        <Flex align="center" gap={3} minW={0} flexShrink={0}>
          <Icon name="need_any_help" fontSize={{ base: '3xl', lg: '5xl' }} color="orange.500" flexShrink={0} />
          <Heading as="p" color="orange.500" fontSize={{ base: 'md', lg: 'lg' }}>
            Need any help?
          </Heading>
        </Flex>
        <Flex
          flex="1"
          minW={0}
          direction={{ base: 'column', sm: 'row' }}
          align={{ base: 'stretch', sm: 'center' }}
          gap={3}
          flexWrap="wrap"
        >
          <Button px={7} onClick={() => navigate('/faq')} w={{ base: '100%', sm: 'auto' }}>
            FAQ
          </Button>
          <Button width={{ base: '100%', sm: 'fit-content' }} onClick={() => navigate('/tutorial')}>
            Review the onboarding
          </Button>
        </Flex>
      </Flex>
    </Box>
  );
};

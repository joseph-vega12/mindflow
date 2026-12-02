import { Box, Button, Flex, Grid, Heading, Stack } from '@chakra-ui/react';
import React, { FC } from 'react';

import { SpeedReadTestConfig } from './index';

import { EssayOrCustomEssayDocumentWithId } from 'types';
import { HtmlRender } from 'components/common/HtmlRender';

interface Props {
  onFinishTest: () => void;
  essay?: EssayOrCustomEssayDocumentWithId;
  testConfig: SpeedReadTestConfig;
}

export const SpeedReadTest: FC<Props> = ({ onFinishTest, essay, testConfig }) => {
  const displayFontSize = Math.min(testConfig.fontSize, 22);

  return (
    <Grid
      templateColumns={{ base: '1fr', md: '1fr 2fr 8fr', lg: '1fr 2fr 8fr 1fr' }}
      alignItems={{ base: 'stretch', md: 'center' }}
      w="100%"
      minW={0}
      maxW="100%"
      rowGap={{ base: 3, md: 0 }}
    >
      <Box display={{ base: 'none', lg: 'block' }} />
      <Stack
        justifyContent="center"
        px={{ base: 0, md: 'none', lg: 'md' }}
        paddingRight={{ base: 0, md: 'lg', lg: 'none' }}
        display={{ base: 'none', md: 'flex' }}
      >
        <Button size="sm" colorScheme="green" onClick={onFinishTest}>
          Finished
        </Button>
      </Stack>
      <Box gridColumn={{ base: '1', md: '2 / 4' }} my={{ base: 2, md: 4 }} minW={0} w="100%" maxW="100%">
        <Heading
          textStyle="title-with-border-bottom"
          fontSize={{ base: 'xs', sm: 'sm', md: 'md' }}
          px={2}
          mb={3}
          wordBreak="break-word"
          lineHeight="short"
        >
          {essay?.name}
        </Heading>
        <Box overflow="auto" maxHeight={{ base: '60vh', md: '65vh' }} minW={0}>
          <HtmlRender
            html={`
              <style>
                .htmlRender {
                  text-indent: 25px;
                  font-family: ${testConfig.fontFamily};
                  font-size: ${testConfig.fontSize}px;
                  word-break: break-word;
                  overflow-wrap: anywhere;
                }
                @media (max-width: 47.99em) {
                  .htmlRender {
                    font-size: ${displayFontSize}px;
                  }
                }
              </style>
              <div class='htmlRender'>
                ${essay?.textHtml}
              </div>
            `}
          />

          <Flex justifyContent="center" mt={5}>
            <Button size="sm" colorScheme="green" onClick={onFinishTest} mr={4}>
              Finished
            </Button>
          </Flex>
        </Box>
      </Box>
    </Grid>
  );
};

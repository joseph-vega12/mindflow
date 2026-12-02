import React, { FC, useState } from 'react';

import {
  Flex as ChakraFlex,
  Heading as ChakraHeading,
  Icon as ChakraIcon,
  Input as ChakraInput,
  InputGroup as ChakraInputGroup,
  InputRightElement as ChakraInputRightElement,
  SimpleGrid
} from '@chakra-ui/react';
import { useQuery } from 'react-query';

import { Essay, EssayDocumentWithId } from 'types';

import { BasePage, BasePageTitle } from 'components/layout/Pages';
import { Indicator } from 'components/common';
import { TextsTable } from 'components/Pages/Library/TextsTables';

import { useAuthContext, useFirebaseContext, useTestResultList } from 'lib/firebase';
import { useDebounce } from 'lib/customHooks';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from 'lib/firebase/firebaseInit';

export const Library: FC = () => {
  const { firestore } = useFirebaseContext();
  const { user } = useAuthContext();

  const [searchValue, setSearchValue] = useState<string>('');
  const [essays, setEssays] = useState<EssayDocumentWithId[]>([]);

  const userDifficultLevel = user?.userDetails?.difficultLevel;

  const { data: rawEssays, isFetching } = useQuery(
    ['library', 'essays', userDifficultLevel],
    async () => {
      const essayRef = collection(db, 'essays').withConverter<EssayDocumentWithId>({
        fromFirestore: (doc) => {
          return {
            id: doc.id,
            ...(doc.data() as Essay)
          };
        },
        toFirestore: (doc: EssayDocumentWithId) => doc
      });

      const essayQuery = query(essayRef, where('category', '==', userDifficultLevel));
      const essaySnap = await getDocs(essayQuery);

      return essaySnap.docs.map((doc) => doc.data());
    },
    {
      enabled: !!userDifficultLevel,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      onSuccess(textsResp) {
        setEssays(textsResp);
      }
    }
  );

  // Filter after update in the search string
  useDebounce(
    () => {
      if (!rawEssays) return;

      const treatSearchString = (str: string): string => str.toLocaleLowerCase().split(' ').join('_');
      const treatedSearchValue = treatSearchString(searchValue);

      if (!treatedSearchValue) {
        // @ts-ignore
        return setEssays(rawEssays);
      }

      setEssays(
        // @ts-ignore
        rawEssays.filter((text) => {
          return treatSearchString(text.name).includes(treatedSearchValue);
        })
      );
    },
    500,
    [rawEssays, searchValue]
  );

  const practiceResultsQuantity = useTestResultList(['practice']).length;
  const brainEyeResultsQuantity = useTestResultList(['brain-eye-coordination']).length;

  return (
    <BasePage spacing="md" minW={0} maxW="100%" overflow="hidden">
      <BasePageTitle title="Practice Exercises" paddingBottom="lg" />
      <ChakraFlex height="100%" minW={0} w="100%" flexDirection="column" gap={4}>
        <SimpleGrid columns={{ base: 1, sm: 3 }} gap={{ base: 3, md: 4 }} minW={0} w="100%">
          <Indicator color="blue.500" label="Practice Completed" value={practiceResultsQuantity} minW={0} />
          <Indicator
            color="blue.500"
            label="Brain-Eye Coordination Completed"
            value={brainEyeResultsQuantity}
            minW={0}
          />
          <Indicator
            color="blue.500"
            label="Total Completed"
            value={practiceResultsQuantity + brainEyeResultsQuantity}
            minW={0}
          />
        </SimpleGrid>

        <ChakraFlex
          alignItems={{ base: 'stretch', sm: 'center' }}
          flexDirection={{ base: 'column', sm: 'row' }}
          gap={3}
          minW={0}
          w="100%"
        >
          <ChakraHeading
            fontSize={{ base: 'sm', md: 'md' }}
            whiteSpace="nowrap"
            textStyle="title-with-border-bottom"
            flexShrink={0}
          >
            Essays List
          </ChakraHeading>
          <ChakraFlex flex="1" minW={0} w="100%" maxW={{ base: '100%', sm: '320px' }}>
            <ChakraInputGroup size="sm" w="100%">
              <ChakraInput
                borderRadius="sm"
                borderColor="gray.400"
                placeholder="Search"
                value={searchValue}
                onChange={(ev) => setSearchValue(ev.target.value)}
              />
              <ChakraInputRightElement>
                <ChakraIcon name="search" />
              </ChakraInputRightElement>
            </ChakraInputGroup>
          </ChakraFlex>
        </ChakraFlex>

        <ChakraFlex minW={0} w="100%" direction="column">
          <TextsTable data={essays ?? []} isLoading={isFetching} />
        </ChakraFlex>
      </ChakraFlex>
    </BasePage>
  );
};

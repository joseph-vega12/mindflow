import {
  Button as ChakraButton,
  Flex as ChakraFlex,
  FormLabel as ChakraFormLabel,
  Input as ChakraInput,
  Modal as ChakraModal,
  ModalBody as ChakraModalBody,
  ModalCloseButton as ChakraModalCloseButton,
  ModalContent as ChakraModalContent,
  ModalFooter as ChakraModalFooter,
  ModalHeader as ChakraModalHeader,
  ModalOverlay as ChakraModalOverlay
} from '@chakra-ui/react';
import { useMutation, useQueryClient } from 'react-query';
import React, { FC, useMemo, useState } from 'react';

import { CustomEssay } from 'types';
import { HtmlEditor } from 'components/common';
import { toast } from 'react-toastify';
import { addDoc, collection } from 'firebase/firestore';
import { db } from 'lib/firebase/firebaseInit';
import { useAuthContext, useFirebaseContext } from 'lib/firebase';

export interface Props {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const UploadCustomEssayModal: FC<Props> = ({ isOpen, onClose, onOpen }) => {
  const [customText, setCustomText] = useState<{
    name: string;
    author: string;
    source: string;
    content: string;
    textHtml: string;
  }>({
    name: '',
    author: '',
    source: '',
    content: '',
    textHtml: ''
  });

  const { user } = useAuthContext();
  const { firestore } = useFirebaseContext();
  const queryClient = useQueryClient();

  const { mutate: uploadCustomText, isLoading } = useMutation(
    async () => {
      const newCustomText: CustomEssay = {
        ...customText,
        totalOfSentences: customText.content
          .replace(/[\u0001]/gi, ' ')
          .split(' ')
          .filter((s) => s).length,
        userId: user?.uid ?? '',
        timestamp: +new Date(),
        category: user.userDetails.difficultLevel
      };

      await addDoc(collection(db, 'customEssays'), newCustomText);

      await queryClient.invalidateQueries('essays');
    },
    {
      onSuccess() {
        toast.success('Text uploaded successfully');
        onClose();
      }
    }
  );

  const isValidForm = useMemo(() => {
    return customText.name && customText.author && customText.source && customText.content;
  }, [customText]);

  return (
    <ChakraModal size="2xl" scrollBehavior="inside" isOpen={isOpen} isCentered onClose={onClose}>
      <ChakraModalOverlay />
      {/* Below lg keep a 16px gutter each side and cap the height to the viewport so the body scrolls
          inside the dialog; from lg up it is the same centred 2xl dialog as before. */}
      <ChakraModalContent
        borderRadius="sm"
        mx={{ base: 4, lg: 'auto' }}
        w={{ base: 'calc(100% - 2rem)', lg: '100%' }}
        maxH={{ base: 'calc(100dvh - 2rem)', lg: 'calc(100% - 7.5rem)' }}
        my={{ base: 4, lg: 'auto' }}
        minW={0}
      >
        <ChakraModalHeader
          color="blue.500"
          borderBottom="sm"
          borderBottomColor="gray.300"
          fontWeight="bold"
          fontSize={{ base: 'lg', md: 'xl' }}
          pl={{ base: 4, md: 6 }}
          pr={{ base: 12, lg: 6 }}
          wordBreak="break-word"
        >
          Upload your custom text
        </ChakraModalHeader>
        <ChakraModalCloseButton
          mt={1}
          w={{ base: 10, lg: 8 }}
          h={{ base: 10, lg: 8 }}
          background="transparent"
          border="none"
          outline="none"
          boxShadow="0"
          color="gray.500"
          cursor="pointer"
          onClick={onClose}
        />
        <ChakraModalBody py={{ base: 4, md: 6 }} px={{ base: 4, md: 6 }} overflow="auto" minW={0}>
          <ChakraFlex flexDirection="column">
            <ChakraFormLabel>Text Name</ChakraFormLabel>
            <ChakraInput
              borderRadius="sm"
              onChange={({ target }) =>
                setCustomText((previousState) => ({
                  ...previousState,
                  name: target.value
                }))
              }
            />
          </ChakraFlex>
          <ChakraFlex
            width="100%"
            my="md"
            flexDirection={{ base: 'column', md: 'row' }}
            gap={{ base: 3, md: 0 }}
            minW={0}
          >
            <ChakraFlex width="100%" flexDirection="column" marginRight={{ base: 0, md: 'md' }} minW={0}>
              <ChakraFormLabel>Text Author</ChakraFormLabel>
              <ChakraInput
                borderRadius="sm"
                onChange={({ target }) =>
                  setCustomText((previousState) => ({
                    ...previousState,
                    author: target.value
                  }))
                }
              />
            </ChakraFlex>
            <ChakraFlex width="100%" flexDirection="column" minW={0}>
              <ChakraFormLabel>Text Source</ChakraFormLabel>
              <ChakraInput
                borderRadius="sm"
                onChange={({ target }) =>
                  setCustomText((previousState) => ({
                    ...previousState,
                    source: target.value
                  }))
                }
              />
            </ChakraFlex>
          </ChakraFlex>
          <ChakraFlex flexDirection="column" minW={0} maxW="100%">
            <ChakraFormLabel fontSize="md">Text</ChakraFormLabel>
            <HtmlEditor
              textHtml=""
              onChange={(textHtml, content) =>
                setCustomText((previousState) => ({
                  ...previousState,
                  textHtml,
                  content
                }))
              }
            />
          </ChakraFlex>
        </ChakraModalBody>
        <ChakraModalFooter borderTop="sm" borderTopColor="gray.300" px={{ base: 4, md: 6 }}>
          <ChakraButton
            borderRadius="sm"
            w={{ base: '100%', sm: 'auto' }}
            colorScheme="blue"
            isDisabled={!isValidForm}
            isLoading={isLoading}
            onClick={() => uploadCustomText()}
          >
            Upload text
          </ChakraButton>
        </ChakraModalFooter>
      </ChakraModalContent>
    </ChakraModal>
  );
};

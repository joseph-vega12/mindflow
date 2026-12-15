import React, { FC, useMemo } from 'react';

import {
  Button as ChakraButton,
  Flex as ChakraFlex,
  Modal as ChakraModal,
  ModalBody as ChakraModalBody,
  ModalCloseButton as ChakraModalCloseButton,
  ModalContent as ChakraModalContent,
  ModalFooter as ChakraModalFooter,
  ModalHeader as ChakraModalHeader,
  ModalOverlay as ChakraModalOverlay,
  Text as ChakraText
} from '@chakra-ui/react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useMutation } from 'react-query';

import { Diagnostic, DiagnosticDocumentWithId } from 'types';

import { useFirebaseContext } from 'lib/firebase';

import { DiagnosticsPanelModalForm } from './DiagnosticsPanelModalForm';
import { DiagnosticsPanelModalQuestions } from './DiagnosticsPanelModalQuestions';
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';
import { db } from 'lib/firebase/firebaseInit';

interface DiagnosticsPanelModalProps {
  editedDiagnostic?: DiagnosticDocumentWithId;
  isOpen: boolean;
  onClose: () => void;
}

export const DiagnosticsPanelModal: FC<DiagnosticsPanelModalProps> = ({ editedDiagnostic, isOpen, onClose }) => {
  const { firestore } = useFirebaseContext();

  const methods = useForm<DiagnosticDocumentWithId>({
    defaultValues: editedDiagnostic || {
      id: '',
      name: '',
      title: '',
      author: '',
      source: '',
      category: 'gmat',
      text: '',
      content: '',
      difficult: 0,
      totalOfSentences: 0,
      questions: []
    }
  });

  const formValues = methods.watch();

  const isEditMode = useMemo(() => !!editedDiagnostic, [editedDiagnostic]);

  const createOrUpdateDiagnosticsMutation = useMutation(
    async () => {
      const parsedDiagnostic: Diagnostic = {
        ...formValues,
        totalOfSentences: formValues.content
          .replace(/[\u0001]/gi, ' ')
          .split(' ')
          .filter((s) => s).length
      };

      const diagnosticRef = collection(db, 'diagnostics')
      const { id, ...dataToSave } = parsedDiagnostic;

      if (isEditMode) {
        await updateDoc(doc(diagnosticRef, editedDiagnostic.id), dataToSave);
      } else {
        await addDoc(diagnosticRef, dataToSave)
      }
    },
    {
      onSuccess: () => {
        if (isEditMode) toast.success('Diagnostic updated successfully');
        else toast.success('Diagnostic created successfully');
        onClose();
      }
    }
  );

  const isFormValid = useMemo(() => {
    const { name, category, content, questions } = formValues;

    const isBasicFormValid = !!name && !!content && !!category && questions?.length > 0;
    const isQuestionsFormInvalid = questions?.some((question) => !question.label || !question.correctAnswer);
    return isBasicFormValid && !isQuestionsFormInvalid;
  }, [formValues]);

  return (
    <ChakraModal isCentered size="lg" scrollBehavior="inside" isOpen={isOpen} onClose={() => onClose()}>
      <ChakraModalOverlay />
      {/* Below lg keep a 16px gutter each side and cap the height to the viewport so the body scrolls inside
          the dialog; from lg up it is the same centred lg dialog as before. */}
      <ChakraModalContent
        borderRadius="sm"
        mx={{ base: 4, lg: 'auto' }}
        w={{ base: 'calc(100% - 2rem)', lg: '100%' }}
        maxH={{ base: 'calc(100dvh - 2rem)', lg: 'calc(100% - 7.5rem)' }}
        my={{ base: 4, lg: 'auto' }}
        minW={0}
      >
        <ChakraModalHeader
          borderBottom="sm"
          borderBottomColor="gray.300"
          pl={{ base: 4, md: 6 }}
          pr={{ base: 12, lg: 6 }}
          wordBreak="break-word"
        >
          {isEditMode ? 'Edit Diagnostic' : 'Create New Diagnostic'}
        </ChakraModalHeader>
        <ChakraModalCloseButton top="12px" borderRadius="sm" />

        <ChakraModalBody paddingY="lg" px={{ base: 4, md: 6 }} minW={0}>
          <ChakraFlex width="100%" height="100%" flexDirection="column">
            <FormProvider {...methods}>
              <DiagnosticsPanelModalForm />
              <DiagnosticsPanelModalQuestions />
            </FormProvider>
          </ChakraFlex>
        </ChakraModalBody>

        {/* Phones: full-width button(s) on top and "Close" centred below; from sm it is the same single row. */}
        <ChakraModalFooter
          borderTop="sm"
          borderTopColor="gray.300"
          justifyContent="space-between"
          flexDirection={{ base: 'column-reverse', sm: 'row' }}
          alignItems={{ base: 'stretch', sm: 'center' }}
          px={{ base: 4, md: 6 }}
        >
          <ChakraText
            cursor="pointer"
            colorScheme="blue"
            marginRight={{ base: 0, sm: 'lg' }}
            marginTop={{ base: 3, sm: 0 }}
            textAlign={{ base: 'center', sm: 'left' }}
            onClick={() => onClose()}
          >
            Close
          </ChakraText>
          <ChakraFlex w={{ base: '100%', sm: 'auto' }} gap={{ base: 2, sm: 0 }}>
            <ChakraButton
              flex={{ base: 1, sm: 'initial' }}
              borderRadius="sm"
              colorScheme="blue"
              variantColor="blue"
              isDisabled={!isFormValid}
              isLoading={createOrUpdateDiagnosticsMutation.isLoading}
              onClick={() => createOrUpdateDiagnosticsMutation.mutate()}
            >
              {isEditMode ? 'Update Diagnostic' : 'Create Diagnostic'}
            </ChakraButton>
          </ChakraFlex>
        </ChakraModalFooter>
      </ChakraModalContent>
    </ChakraModal>
  );
};

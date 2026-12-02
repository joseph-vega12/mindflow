import { HTMLAttributes } from 'react';
import styled from '@emotion/styled';

export const CellComponent = styled.td<
  HTMLAttributes<any> & {
    background?: string;
    fontSize?: string;
    width?: string | number;
    minWidth?: string | number;
    allowWrap?: boolean;
  }
>`
  width: ${(p) => p.width ?? ''};
  min-width: ${(p) => p.minWidth ?? ''};
  padding: 10px;

  overflow: ${(p) => (p.allowWrap ? 'visible' : 'hidden')};
  text-overflow: ${(p) => (p.allowWrap ? 'clip' : 'ellipsis')};
  white-space: ${(p) => (p.allowWrap ? 'normal' : 'nowrap')};
  word-break: ${(p) => (p.allowWrap ? 'break-word' : 'normal')};
  text-align: left;
`;

import tw, { css, styled } from 'twin.macro';

import React from 'react';
import { withSubComponents } from '@/lib/helpers';

const Icon: React.FC<{ icon: React.ElementType }> = ({ icon: Icon }) => <Icon className={'text-theme-primary'} />;

const Wrapper = styled.div<{ $admin?: boolean }>`
    ${tw`w-full flex flex-col px-3`};

    & > a {
        ${tw`relative w-full flex flex-row items-center text-neutral-400 cursor-pointer select-none px-3 rounded-lg`};
        ${tw`hover:text-neutral-100 hover:bg-white/5`};
        height: ${({ $admin }) => ($admin ? '2.5rem' : '2.9rem')};
        ${tw`transition-all duration-200`};

        & > svg {
            ${tw`h-5 w-5 flex flex-shrink-0 transition-transform duration-200`};
        }

        & > span {
            ${tw`font-sans font-medium text-sm whitespace-nowrap leading-none ml-3`};
        }

        &:hover > svg {
            ${tw`scale-105`};
        }

        &:active,
        &.active {
            background-color: rgb(var(--theme-primary-rgb) / 0.1);
            color: #fff;
            box-shadow: inset 2px 0 0 var(--theme-primary);

            & > svg {
                color: var(--theme-primary);
            }
        }
    }
`;

const Section = styled.div`
    ${tw`font-sans font-semibold text-neutral-500 whitespace-nowrap uppercase ml-3 mb-1 select-none`};
    font-size: 0.65rem;
    letter-spacing: 0.14em;

    &:not(:first-of-type) {
        ${tw`mt-5`};
    }
`;

const User = styled.div`
    ${tw`w-full flex items-center justify-start px-4 py-3 bg-black/20 border-t border-white/5`};
`;

const Sidebar = styled.div<{ $collapsed?: boolean }>`
    ${tw`hidden md:flex h-screen flex-col items-center flex-shrink-0 overflow-x-hidden ease-linear`};
    ${tw`transition-all duration-500 border-r border-white/5`};
    ${tw`w-[16.5rem]`};

    & > a,
    & > span > a {
        ${tw`h-10 w-full flex flex-row items-center text-neutral-400 cursor-pointer select-none px-6`};
        ${tw`hover:text-neutral-50`};

        & > svg {
            ${tw`transition-none h-5 w-5 flex flex-shrink-0`};
        }

        & > span {
            ${tw`font-sans font-medium text-sm whitespace-nowrap leading-none ml-3`};
        }
    }

    ${props =>
        props.$collapsed &&
        css`
            ${tw`w-20`};

            ${Section} {
                ${tw`invisible`};
            }

            ${Wrapper} {
                ${tw`px-3`};

                & > a {
                    ${tw`justify-center px-0`};
                }
            }

            & > a {
                ${tw`justify-center px-4`};
            }

            & > a > span,
            ${User} > div,
            ${User} > a,
            ${Wrapper} > a > span {
                ${tw`hidden`};
            }
        `};
`;

export default withSubComponents(Sidebar, { Section, Wrapper, User, Icon });

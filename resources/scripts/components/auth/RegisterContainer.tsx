import { useStoreState } from 'easy-peasy';
import type { FormikHelpers } from 'formik';
import { Formik } from 'formik';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Reaptcha from 'reaptcha';
import tw from 'twin.macro';
import { object, string } from 'yup';

import LoginFormContainer from '@/components/auth/LoginFormContainer';
import Field from '@/elements/Field';
import { Button } from '@/elements/button';
import useFlash from '@/plugins/useFlash';
import register from '@/api/routes/auth/register';
import { login } from '@/api/routes/auth/login';
import { AtSymbolIcon, IdentificationIcon, KeyIcon, LockOpenIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';

interface Values {
    username: string;
    email: string;
    password: string;
    confirm_password: string;
}

function RegisterContainer() {
    const { t } = useTranslation();
    const ref = useRef<Reaptcha>(null);
    const token = useRef('');

    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const { enabled: recaptchaEnabled, siteKey } = useStoreState(state => state.settings.data!.recaptcha);

    useEffect(() => {
        clearFlashes();
    }, []);

    const onSubmit = (values: Values, { setSubmitting }: FormikHelpers<Values>) => {
        clearFlashes();

        // If there is no token in the state yet, request the token and then abort this submit request
        // since it will be re-submitted when the recaptcha data is returned by the component.
        if (recaptchaEnabled && !token.current) {
            ref.current!.execute().catch(error => {
                console.error(error);

                setSubmitting(false);
                clearAndAddHttpError({ error });
            });

            return;
        }

        register({ ...values, recaptchaData: token.current })
            .then(() => {
                login({ ...values, recaptchaData: token.current }).then(() => {
                    // @ts-expect-error this is valid
                    window.location = '/';
                });
            })
            .catch(error => {
                console.error(error);

                token.current = '';
                if (ref.current) ref.current.reset();

                setSubmitting(false);
                clearAndAddHttpError({ error });
            });
    };

    return (
        <Formik
            onSubmit={onSubmit}
            initialValues={{ username: '', email: '', password: '', confirm_password: '' }}
            validationSchema={object().shape({
                username: string().required(t('A username must be provided.')),
                email: string().email().required(t('You must provide a valid email.')),
                password: string().required(t('Please enter your account password.')),
                confirm_password: string().required(t('Please enter the password confirmation.')),
            })}
        >
            {({ isSubmitting, setSubmitting, submitForm }) => (
                <LoginFormContainer title={t('Create an Account')}>
                    <Field
                        type={'text'}
                        label={t('Username')}
                        icon={IdentificationIcon}
                        name={'username'}
                        placeholder={'user_account'}
                        disabled={isSubmitting}
                    />
                    <div css={tw`mt-6`}>
                        <Field
                            type={'text'}
                            label={t('Email Address')}
                            icon={AtSymbolIcon}
                            name={'email'}
                            placeholder={'user@rensth.ai.id'}
                            disabled={isSubmitting}
                        />
                    </div>
                    <div css={tw`mt-6`}>
                        <Field
                            type={'password'}
                            label={t('Password')}
                            icon={KeyIcon}
                            name={'password'}
                            placeholder={'••••••••••••'}
                            disabled={isSubmitting}
                        />
                    </div>
                    <div css={tw`mt-6`}>
                        <Field
                            type={'password'}
                            label={t('Confirm Password')}
                            icon={LockOpenIcon}
                            name={'confirm_password'}
                            placeholder={'••••••••••••'}
                            disabled={isSubmitting}
                        />
                    </div>
                    <div css={tw`mt-6`}>
                        <Button
                            type={'submit'}
                            loading={isSubmitting}
                            className={'w-full'}
                            size={Button.Sizes.Large}
                            disabled={isSubmitting}
                        >
                            {t('Register')}

                        </Button>
                    </div>
                    {recaptchaEnabled && (
                        <Reaptcha
                            ref={ref}
                            size={'invisible'}
                            sitekey={siteKey || '_invalid_key'}
                            onVerify={response => {
                                token.current = response;
                                submitForm();
                            }}
                            onExpire={() => {
                                setSubmitting(false);
                                token.current = '';
                            }}
                        />
                    )}
                    <div css={tw`mt-6 text-center`}>
                        <Link
                            to={'/auth/login'}
                            css={tw`text-xs text-neutral-300 tracking-wide no-underline uppercase font-medium hover:text-neutral-600`}
                        >
                            {t('Return to Login')}

                        </Link>
                    </div>
                </LoginFormContainer>
            )}
        </Formik>
    );
}

export default RegisterContainer;

import LegalPage, { List, P, Strong } from './LegalPage';

const PrivacyContainer = () => (
    <LegalPage
        title={'Privacy Policy'}
        subtitle={'What data Rensth collects, why, and the choices you have.'}
        intro={
            <>
                <P>
                    This policy explains how <Strong>Rensth</Strong> (&quot;we&quot;, &quot;us&quot;) processes personal
                    data when you use rensth.ai.id and our hosting services. We follow the principles of Indonesia&apos;s
                    Personal Data Protection Law (UU No. 27/2022) and, where applicable, the GDPR for customers in
                    Europe.
                </P>
            </>
        }
        sibling={{ to: '/account/billing/terms', label: 'Terms of Service' }}
        sections={[
            {
                id: 'controller',
                title: 'Who is responsible',
                body: (
                    <P>
                        Rensth is the data controller for the personal data described here. You can reach us through a
                        support ticket in the panel or our Discord community linked from rensth.ai.id.
                    </P>
                ),
            },
            {
                id: 'collected',
                title: 'Data we collect',
                body: (
                    <>
                        <List
                            items={[
                                <>
                                    <Strong>Account data</Strong>: username, email address, hashed password, optional
                                    profile image, two-factor secret or passkey credentials.
                                </>,
                                <>
                                    <Strong>Billing data</Strong>: invoices, order history, billing address if you
                                    provide one, and payment references from our payment providers. We never store
                                    full card numbers; card payments are handled by Stripe.
                                </>,
                                <>
                                    <Strong>Technical data</Strong>: IP addresses, browser and device information,
                                    session and security logs, and actions taken in the panel.
                                </>,
                                <>
                                    <Strong>Service data</Strong>: the files, databases, console output and
                                    configuration you upload or create on your servers. You remain the owner of this
                                    data; we process it only to run the service.
                                </>,
                                <>
                                    <Strong>Support data</Strong>: tickets, chat and email messages you send us.
                                </>,
                            ]}
                        />
                    </>
                ),
            },
            {
                id: 'purpose',
                title: 'Why we use it',
                body: (
                    <>
                        <List
                            items={[
                                'To create and secure your account, deliver the services you ordered, and provide support.',
                                'To process payments, issue invoices and meet tax and accounting obligations.',
                                'To detect abuse, fraud and attacks, and to keep the platform stable and safe.',
                                'To send service messages (renewal reminders, maintenance, security alerts). Marketing messages are only sent with your consent and can be opted out at any time.',
                                'To comply with legal requests and enforce our Terms of Service.',
                            ]}
                        />
                        <P>
                            We rely on the performance of our contract with you, our legal obligations, our legitimate
                            interest in running a secure service, and (where required) your consent.
                        </P>
                    </>
                ),
            },
            {
                id: 'cookies',
                title: 'Cookies and local storage',
                body: (
                    <P>
                        We use strictly necessary cookies and local storage for login sessions, CSRF protection and
                        remembering your preferences (such as the collapsed sidebar). We do not use advertising
                        cookies or third-party trackers. Clearing your browser storage logs you out.
                    </P>
                ),
            },
            {
                id: 'sharing',
                title: 'Sharing and processors',
                body: (
                    <>
                        <P>We do not sell your personal data. We share it only with:</P>
                        <List
                            items={[
                                'Payment providers (for example Stripe and our QRIS gateway) to process payments.',
                                'Infrastructure and network providers that host the panel and servers, including servers located outside Indonesia.',
                                'Professional advisers, auditors or authorities where required by law, or to protect our rights.',
                                'A successor in the event of a merger or acquisition, under the same protections.',
                            ]}
                        />
                    </>
                ),
            },
            {
                id: 'transfers',
                title: 'International transfers',
                body: (
                    <P>
                        Some providers process data outside Indonesia (for example in the United States or the
                        European Union). Where required, we rely on appropriate safeguards such as standard
                        contractual clauses and ensure the recipient provides a comparable level of protection.
                    </P>
                ),
            },
            {
                id: 'retention',
                title: 'How long we keep it',
                body: (
                    <>
                        <List
                            items={[
                                'Account data is kept while your account exists and for a short period afterwards to handle disputes and fraud.',
                                'Invoices and payment records are kept for the period required by Indonesian tax and accounting rules.',
                                'Access and security logs are kept for up to 12 months, unless needed to investigate an incident.',
                                'Server files are deleted a reasonable time after termination or non-payment, so keep your own backups.',
                            ]}
                        />
                    </>
                ),
            },
            {
                id: 'security',
                title: 'Security',
                body: (
                    <P>
                        We protect data with hashed passwords, two-factor authentication support, encrypted transport
                        (HTTPS), least-privilege access and monitoring. No system is perfectly secure; please use a
                        strong unique password and enable two-factor authentication.
                    </P>
                ),
            },
            {
                id: 'rights',
                title: 'Your rights',
                body: (
                    <>
                        <P>
                            Subject to applicable law, you may request access to your data, correction, deletion,
                            restriction of processing, portability, or object to certain processing. You may also
                            withdraw consent where processing is based on it.
                        </P>
                        <P>
                            Send requests via a support ticket from your account so we can verify your identity. We
                            respond within the time required by law and will keep some records where the law obliges us
                            to. You may complain to the Indonesian data protection authority if your request is not
                            handled properly.
                        </P>
                    </>
                ),
            },
            {
                id: 'children',
                title: 'Children',
                body: <P>The service is not directed to children under 18. If you believe a child created an account, contact us and we will remove it.</P>,
            },
            {
                id: 'changes',
                title: 'Changes to this policy',
                body: (
                    <P>
                        We may update this policy as the service evolves. Material changes will be announced in the
                        panel or on Discord. The version published here is always the current one.
                    </P>
                ),
            },
        ]}
    />
);

export default PrivacyContainer;

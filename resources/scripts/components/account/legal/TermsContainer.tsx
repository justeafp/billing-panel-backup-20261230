import LegalPage, { List, P, Strong } from './LegalPage';

const TermsContainer = () => (
    <LegalPage
        title={'Terms of Service'}
        subtitle={'The rules that apply when you use Rensth hosting services.'}
        intro={
            <>
                <P>
                    These Terms of Service (&quot;Terms&quot;) govern your use of the hosting panel and services
                    operated under the <Strong>Rensth</Strong> name (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;).
                    By creating an account, placing an order or using a server you agree to these Terms. If you do not
                    agree, please do not use the service.
                </P>
                <P>
                    You must be at least 18 years old, or use the service with the consent of a parent or legal
                    guardian, and have the legal capacity to enter into this agreement.
                </P>
            </>
        }
        sibling={{ to: '/account/billing/privacy', label: 'Privacy Policy' }}
        sections={[
            {
                id: 'services',
                title: 'Services',
                body: (
                    <>
                        <P>
                            We provide game server hosting, bot hosting, voice hosting and related infrastructure
                            services, delivered through our panel at rensth.ai.id and our partner nodes.
                        </P>
                        <P>
                            Resource limits (CPU, memory, disk, slots, ports) are defined per plan and enforced by the
                            platform. Allocations, databases and backups are subject to the plan&apos;s feature limits.
                            Services are intended for the workloads described on the order page; using a plan for a
                            different purpose may be restricted.
                        </P>
                    </>
                ),
            },
            {
                id: 'account',
                title: 'Your account',
                body: (
                    <>
                        <P>
                            You are responsible for the accuracy of your account details, for keeping your password,
                            passkeys and API keys secret, and for everything that happens under your account.
                        </P>
                        <List
                            items={[
                                'One person or organisation per account. Sharing credentials is at your own risk.',
                                'Notify us immediately if you believe your account has been compromised.',
                                'You may not create accounts to evade a suspension, ban or payment obligation.',
                            ]}
                        />
                    </>
                ),
            },
            {
                id: 'acceptable-use',
                title: 'Acceptable use',
                body: (
                    <>
                        <P>You may use the service only for lawful purposes. You may not use it to:</P>
                        <List
                            items={[
                                'Attack, scan or overload networks, servers or people you do not own or have permission to test (including DDoS, amplification, spoofing or sending spam).',
                                'Host malware, phishing pages, fraud infrastructure, or content that infringes copyright, trademarks or other rights.',
                                'Host illegal content, including material involving the sexual exploitation of minors, or content that is prohibited under Indonesian law.',
                                'Mine cryptocurrency, run public proxies, VPN exits, torrent trackers or other heavy network abuse unless expressly agreed in writing.',
                                'Attempt to access other customers\' servers, the panel infrastructure, or data you are not authorised to access.',
                                'Resell the service without a written reseller agreement.',
                            ]}
                        />
                        <P>
                            We may suspend or remove content that we reasonably believe violates this section, a court
                            order, or the rules of our upstream providers. Where practical we will tell you first.
                        </P>
                    </>
                ),
            },
            {
                id: 'pricing-payment',
                title: 'Pricing and payment',
                body: (
                    <>
                        <P>
                            Prices are listed in Indonesian Rupiah (IDR) on the order page and may change with notice.
                            Orders are paid through the payment methods offered at checkout (for example QRIS or
                            Stripe). Yearly plans are billed at ten times the monthly price unless stated otherwise.
                        </P>
                        <List
                            items={[
                                'Services are activated after payment is confirmed.',
                                'Invoices are due on the renewal date. Unpaid servers may be suspended after a short grace period and deleted, including their data, if payment is not received.',
                                'Chargebacks or reversed payments may lead to immediate suspension.',
                                'Taxes, if applicable, are your responsibility unless collected by us.',
                            ]}
                        />
                    </>
                ),
            },
            {
                id: 'refunds',
                title: 'Refunds',
                body: (
                    <>
                        <P>
                            Payments for active service periods are non-refundable. If a service cannot be provided
                            for reasons within our control, you may request a pro-rated credit or refund for the
                            affected period. Refunds are not given for suspensions caused by a breach of these Terms.
                        </P>
                        <P>
                            Free plans and promotional credit have no cash value. Contact us through a support ticket
                            before opening a payment dispute so we can resolve it.
                        </P>
                    </>
                ),
            },
            {
                id: 'availability',
                title: 'Availability, backups and data',
                body: (
                    <>
                        <P>
                            We aim to keep services online, but no uptime guarantee is given unless a written SLA says
                            otherwise. Maintenance, upstream network issues, DDoS attacks and hardware failures can
                            cause downtime.
                        </P>
                        <P>
                            Backups, where included, are best-effort. <Strong>You are responsible for your own data</Strong>{' '}
                            and for keeping independent copies of anything important. We are not liable for data loss.
                            Server data is deleted a reasonable time after termination, suspension for non-payment, or
                            a cancellation request.
                        </P>
                    </>
                ),
            },
            {
                id: 'suspension',
                title: 'Suspension and termination',
                body: (
                    <>
                        <P>
                            We may suspend or terminate a service if you breach these Terms, if payment fails, if
                            required by law or an upstream provider, or if your use threatens the stability of the
                            platform. You may cancel at any time from the panel; cancellation stops future renewals
                            but does not refund the current period.
                        </P>
                        <P>
                            After termination you may request an export of your server files within the retention
                            window, if the service was not terminated for abuse.
                        </P>
                    </>
                ),
            },
            {
                id: 'liability',
                title: 'Limitation of liability',
                body: (
                    <>
                        <P>
                            To the maximum extent permitted by law, we are not liable for indirect, incidental, special
                            or consequential damages, lost profits, lost data or business interruption. Our total
                            liability for any claim is limited to the amount you paid for the affected service in the
                            three months before the event.
                        </P>
                        <P>
                            You agree to indemnify us against claims arising from content or activity on your servers
                            that breaches these Terms or the law.
                        </P>
                    </>
                ),
            },
            {
                id: 'changes',
                title: 'Changes to these Terms',
                body: (
                    <>
                        <P>
                            We may update these Terms from time to time. Material changes will be announced in the panel
                            or our Discord before they take effect. Continuing to use the service after the effective
                            date means you accept the new version.
                        </P>
                    </>
                ),
            },
            {
                id: 'law',
                title: 'Governing law and contact',
                body: (
                    <>
                        <P>
                            These Terms are governed by the laws of the Republic of Indonesia, without regard to
                            conflict-of-law rules. Disputes are first handled in good faith through support; otherwise
                            they fall under the competent courts of Indonesia.
                        </P>
                        <P>
                            Questions about these Terms? Open a ticket from your panel or reach us on Discord via
                            rensth.ai.id.
                        </P>
                    </>
                ),
            },
        ]}
    />
);

export default TermsContainer;

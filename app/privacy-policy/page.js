import PolicyPage from '@/components/PolicyPage';
import {policy} from '@/lib/content';
export const metadata={title:'Privacy Policy'};
export default function Page(){return <PolicyPage doc={policy.privacy}/>}

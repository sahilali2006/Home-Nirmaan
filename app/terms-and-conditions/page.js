import PolicyPage from '@/components/PolicyPage';
import {policy} from '@/lib/content';
export const metadata={title:'Terms & Conditions'};
export default function Page(){return <PolicyPage doc={policy.terms}/>}

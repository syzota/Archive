import Archive from "@/components/Archive";
import {getPublicContent} from "@/lib/public-content";
export const dynamic="force-dynamic";
export default async function Home(){
 return <Archive content={await getPublicContent()}/>;
}

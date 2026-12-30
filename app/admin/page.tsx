import type {Metadata} from "next";
import AdminStudio from "./studio";
import "./admin.css";
export const metadata:Metadata={title:"SYZOTA / Content studio",robots:{index:false,follow:false}};
export default function Admin(){return <AdminStudio/>}

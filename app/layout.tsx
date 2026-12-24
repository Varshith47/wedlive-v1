import './globals.css';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'WedLive — Beautiful weddings, shared everywhere',description:'A wedding streaming workspace for photography studios.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}

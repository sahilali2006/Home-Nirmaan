'use client';
import {Home, LampFloor, Layers3, MapPin, ShieldCheck, Leaf, UsersRound, HardHat, Award, Building2, Grid2X2, UserRound, Facebook, Instagram, Youtube, Linkedin, Phone, Mail, Clock} from 'lucide-react';
export const iconMap={house:Home,lamp:LampFloor,layers:Layers3,pin:MapPin,shield:ShieldCheck,leaf:Leaf,users:UsersRound,helmet:HardHat,award:Award,building:Building2,grid:Grid2X2,user:UserRound,facebook:Facebook,instagram:Instagram,youtube:Youtube,linkedin:Linkedin,phone:Phone,mail:Mail,clock:Clock};
export function Glyph({name,...props}){const I=iconMap[name]||Home;return <I aria-hidden="true" {...props}/>}

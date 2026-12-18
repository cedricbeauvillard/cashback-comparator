import {Button, Card, Paper, Tabs, Text} from '@mantine/core';
import {GetServerSideProps} from 'next';
import Head from 'next/head';
import Link from 'next/link';
import {NextRouter, useRouter} from 'next/router';
import {VFC,useState} from 'react';
import {ExcelOffersV2} from '../../components/business/ExcelOffersV2';
import {AdminDashboardV2} from '../../components/business/AdminDashboardV2';
import {ActivateSellersV2} from '../../components/business/ActivateSellersV2';
import {SellerUpdaterV2} from '../../components/business/SellerUpdaterV2';
import {SellerUpdater} from '../../components/business/SellerUpdater';
import LogoutSvg from '../../components/svg/LogoutSvg';
import {logout} from '../../lib/api/consumers/admin';
import {cookieName,getAdmin} from '../../lib/adminSession';

export interface BackOfficeProps {}

const BackOffice: VFC<BackOfficeProps> = (props: BackOfficeProps) => {
  const router = useRouter();
  const [activeTab,setActiveTab]=useState<string|null>('dashboard');
  const [sellerTarget,setSellerTarget]=useState<{id:number;serial:number}|null>(null);
  const [activationTarget,setActivationTarget]=useState<{id:number|null;serial:number}>({id:null,serial:0});
  const openSeller=(id:number)=>{setSellerTarget(old=>({id,serial:(old?.serial||0)+1}));setActiveTab('v2');};
  const openActivation=(id?:number)=>{setActivationTarget(old=>({id:id??null,serial:old.serial+1}));setActiveTab('activation');};

  return (
    <div>
      <Head>
        <title>Administration MeilleursCashback</title>
        <meta name="description" content="Back office" />
        <meta name="robots" content="noindex"></meta>
        <link rel="icon" href="/logo.webp" />
        <meta property="og:title" content={'Adm - Menu'} />
        <meta property="og:type" content="website" />
        {/* <meta property="og:url" content={url} />
        <meta property="og:image" content={'/logo.webp'} />
        <meta property="og:image:alt" content="M" />*/}
        <meta property="og:description" content={'Description'} />
        <meta property="og:site_name" content="MeilleursCashback" />
      </Head>
      <main className="flex flex-col items-center">
        <Card
          className="w-full sm:w-3/4 mt-4 sm:mt-24"
          style={{height: 'auto'}}
          radius="md"
          p="xl"
          withBorder
          {...props}
        >
          <div className="flex flex-wrap gap-3 justify-between">
            <Text size="lg" weight={500}>
              Menu
            </Text>
            <Button
              size="md"
              color="red"
              radius="md"
              className="w-full sm:w-auto"
              onClick={async () => {
                logout(router);
              }}
              leftIcon={<LogoutSvg width={'1rem'}></LogoutSvg>}
            >
              Déconnexion
            </Button>
          </div>

          <Tabs value={activeTab} onTabChange={setActiveTab} className="h-full mt-6">
            <Tabs.List>
              <Tabs.Tab value="dashboard">Tableau de bord</Tabs.Tab>
              <Tabs.Tab value="gallery">Marchands V1</Tabs.Tab>
              <Tabs.Tab value="v2">Gestion des marchands V2</Tabs.Tab>
              <Tabs.Tab value="activation">Activation V2 par lot</Tabs.Tab>
              <Tabs.Tab value="offersImport">Import Excel offres V2</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="dashboard" pt="xs"><AdminDashboardV2 active={activeTab==='dashboard'} openSeller={openSeller} openActivation={openActivation}/></Tabs.Panel>
            <Tabs.Panel value="gallery" pt="xs" className="h-full">
              <SellerUpdater></SellerUpdater>
            </Tabs.Panel>

            <Tabs.Panel value="v2" pt="xs"><SellerUpdaterV2 key={sellerTarget?.serial||0} initialSellerId={sellerTarget?.id}/></Tabs.Panel>
            <Tabs.Panel value="activation" pt="xs"><ActivateSellersV2 key={activationTarget.serial} initialCategoryId={activationTarget.id}/></Tabs.Panel>
            <Tabs.Panel value="offersImport" pt="xs"><ExcelOffersV2 active={activeTab==='offersImport'}/></Tabs.Panel>
            <Tabs.Panel value="messages" pt="xs">
              Messages tab content
            </Tabs.Panel>

            <Tabs.Panel value="settings" pt="xs">
              Settings tab content
            </Tabs.Panel>
          </Tabs>
        </Card>
      </main>
    </div>
  );
};

export const getServerSideProps: GetServerSideProps<BackOfficeProps, {token: string}> = async (
  context
) => {
  context.res.setHeader('Cache-Control','no-store');
  const admin=await getAdmin(context.req.cookies[cookieName]);
  if(!admin) return {redirect:{destination:'/admin/login',permanent:false}};
  return {props:{}};
};

export default BackOffice;

import {Button, Card, Paper, Tabs, Text} from '@mantine/core';
import {GetServerSideProps} from 'next';
import Head from 'next/head';
import Link from 'next/link';
import {NextRouter, useRouter} from 'next/router';
import {VFC} from 'react';
import {ActivateSellersV2} from '../../components/business/ActivateSellersV2';
import {SellerUpdaterV2} from '../../components/business/SellerUpdaterV2';
import {SellerUpdater} from '../../components/business/SellerUpdater';
import LogoutSvg from '../../components/svg/LogoutSvg';
import {logout} from '../../lib/api/consumers/admin';
import {cookieName,getAdmin} from '../../lib/adminSession';

export interface BackOfficeProps {}

const BackOffice: VFC<BackOfficeProps> = (props: BackOfficeProps) => {
  const router = useRouter();

  return (
    <div>
      <Head>
        <title>Adm - Login</title>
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

          <Tabs defaultValue="gallery" className="h-full mt-6">
            <Tabs.List>
              <Tabs.Tab value="gallery">Marchands V1</Tabs.Tab>
              <Tabs.Tab value="v2">Gestion des marchands V2</Tabs.Tab>
              <Tabs.Tab value="activation">Activation V2 par lot</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="gallery" pt="xs" className="h-full">
              <SellerUpdater></SellerUpdater>
            </Tabs.Panel>

            <Tabs.Panel value="v2" pt="xs"><SellerUpdaterV2 /></Tabs.Panel>
            <Tabs.Panel value="activation" pt="xs"><ActivateSellersV2 /></Tabs.Panel>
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

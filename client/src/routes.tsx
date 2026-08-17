import React from 'react';
import { Switch, Route } from 'wouter';
import Farms from './pages/Farms';
import AddFarm from './pages/AddFarm';
import Welcome from './pages/Welcome';
import Dashboard from './pages/Dashboard';
import Soil from './pages/Soil';
import Nutrients from './pages/Nutrients';
import Crops from './pages/Crops';
import Irrigation from './pages/Irrigation';
import Market from './pages/Market';
import Sensors from './pages/Sensors';
import Assistant from './pages/Assistant';
import Rotation from './pages/Rotation';
import Risks from './pages/Risks';
import Climate from './pages/Climate';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';
import TokenPreview from './pages/TokenPreview';

export function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={Farms} />
      <Route path="/welcome" component={Welcome} />
      <Route path="/farms/new" component={AddFarm} />
      <Route path="/farm/:id" component={Dashboard} />
      <Route path="/farm/:id/soil" component={Soil} />
      <Route path="/farm/:id/crops" component={Crops} />
      <Route path="/farm/:id/nutrients" component={Nutrients} />
      <Route path="/farm/:id/irrigation" component={Irrigation} />
      <Route path="/farm/:id/market" component={Market} />
      <Route path="/farm/:id/sensors" component={Sensors} />
      <Route path="/farm/:id/assistant" component={Assistant} />
      <Route path="/farm/:id/rotation" component={Rotation} />
      <Route path="/farm/:id/risks" component={Risks} />
      <Route path="/farm/:id/climate" component={Climate} />
      <Route path="/alerts" component={Alerts} />
      <Route path="/settings" component={Settings} />
      <Route path="/dev/tokens" component={TokenPreview} />
      <Route component={Farms} />
    </Switch>
  );
}

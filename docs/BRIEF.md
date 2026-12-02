# MASTER DEVELOPMENT BRIEF
## Weather & SkyView — Comprehensive Upgrade, Independent Applications and Shared Development Architecture

## 1. Project objective

I want you to undertake a comprehensive review, redesign, development and enhancement of my existing Weather and SkyView application.

Existing Weather application:

https://benwintle73.github.io/throttle/weather/

In addition to substantially improving the existing application, I want SkyView developed into its own independent standalone application with its own GitHub organisation, repository, GitHub Pages address, branding and installation experience.

My preferred standalone SkyView address is:

https://skyview.github.io/

SkyView must also remain fully integrated within the existing Weather application.

The objective is to create two exceptional applications that complement one another while sharing the same underlying SkyView technology.

### Weather application

An intelligent, visually impressive, immersive and entertaining everyday weather application featuring:

- Accurate weather information.
- Intelligent forecasts.
- Practical weather planning.
- Animated weather environments.
- Interactive characters and entertainment.
- Radar.
- Fully integrated SkyView functionality.

### Standalone SkyView application

A premium interactive 3D world exploration, aviation tracking, atmospheric visualisation and weather exploration application featuring:

- Interactive 3D Earth.
- Real-world terrain.
- Aircraft tracking.
- Atmospheric visualisation.
- Storm tracking.
- Lightning activity.
- Satellite imagery.
- Weather systems.
- Cinematic exploration.

I do not want either application to feel like a generic copy of an existing product.

I want both applications to have their own unique identities, exceptional graphics, intuitive interfaces, reliable functionality and outstanding performance.

**Two independent applications. One shared SkyView engine. One coordinated development and release process.**

---

## 2. Mandatory development rules

Before making changes:

- Perform a comprehensive audit of the existing application, source code, architecture, dependencies, APIs, data providers, graphics engines, themes, features and settings.
- Review the existing GitHub repositories and deployment workflows.
- Identify which of the recommendations in this brief already exist.
- Improve existing implementations rather than unnecessarily rebuilding or duplicating them.
- Identify broken, incomplete, inefficient or redundant functionality.
- Preserve all existing working functionality.
- Preserve existing themes, characters, animations, games, Easter eggs and humorous elements.
- Preserve existing user settings, saved locations and preferences.
- Do not unnecessarily change working APIs or data providers.
- Establish a complete backup and reliable rollback point.
- Record existing production versions and relevant Git commit references.
- Establish isolated development branches and preview environments.
- Ensure preview environments cannot accidentally modify production settings or deployments.
- Do not deploy changes to production until I have reviewed and approved both applications.
- Do not introduce paid APIs, subscriptions or ongoing expenses without my approval.

Use your own initiative to identify additional improvements beyond these instructions.

Do not simply produce an audit and stop. Proceed with implementing the improvements in logical stages, testing each stage thoroughly.

---

## 3. Independent SkyView GitHub organisation and hosting

I want standalone SkyView to have its own completely independent GitHub Pages address, similar to what we previously established for the Jukebox application.

I do not want the standalone SkyView address to contain `benwintle73` or `throttle`.

### Preferred address

https://skyview.github.io/

### GitHub requirements

- Investigate whether the GitHub organisation name `skyview` is available.
- If available, establish the organisation under my ownership and control.
- Create the `skyview.github.io` repository within that organisation.
- Configure GitHub Pages to host the standalone SkyView application at the organisation's root GitHub Pages address.
- Ensure I retain appropriate administrative ownership and control.
- Establish appropriate repository permissions and security.
- Review how the independent Jukebox application was previously established and follow the same general approach where appropriate.

If the preferred organisation name is unavailable, investigate alternatives such as:

- skyview360.github.io
- skyview247.github.io
- skyviewearth.github.io
- skyviewlive.github.io
- exploreskyview.github.io

Investigate other suitable names if necessary.

Present available alternatives to me before selecting a different permanent organisation name.

Do not assume a GitHub organisation name is available simply because its GitHub Pages website does not currently load.

The existing Weather application must retain its current address:

https://benwintle73.github.io/throttle/weather/

Do not relocate the existing Weather application.

---

## 4. Single shared SkyView architecture

This is a critical and permanent architectural requirement.

Do not create two independently maintained copies of SkyView.

Establish a modular, shared SkyView engine that powers both:

1. Integrated SkyView within the Weather application.
2. The independent standalone SkyView application.

Both applications must share the same underlying:

- Graphics and rendering engine.
- Terrain engine.
- Atmospheric rendering.
- Cloud rendering.
- Weather visualisation.
- Aircraft tracking.
- Aircraft models.
- Storm tracking.
- Lightning visualisation.
- Camera controls.
- Map layers.
- Geographical data.
- Weather data providers.
- Graphics settings engine.
- Performance optimisations.
- Shared graphical assets.
- Core functionality.
- Bug fixes.
- New SkyView features.

There must be a single source of truth for SkyView functionality.

My preferred approach is for the independent SkyView repository to become the authoritative source for the shared SkyView engine, with the Weather application consuming an approved, versioned release of that engine.

However, audit the existing architecture before determining the safest and most maintainable implementation.

Investigate appropriate solutions including:

- Shared JavaScript modules.
- Versioned packages.
- GitHub releases.
- Shared build artifacts.
- Automated GitHub Actions workflows.
- Other appropriate modular architectures.

Do not manually copy changes between applications.

Do not create unnecessary runtime dependencies on unversioned files from another repository.

Avoid architectures where a change to a live shared file could unexpectedly break either production application.

Use pinned, compatible engine versions and versioned assets.

Both applications should remain independently accessible and should not unnecessarily depend on the other application's interface or availability.

---

## 5. Permanent synchronised development rule

From this point forward, whenever I request an improvement to SkyView, assume that the improvement applies to both the integrated and standalone versions unless I explicitly specify otherwise.

This includes:

- Graphical improvements.
- Rendering improvements.
- New functionality.
- Aircraft tracking.
- Terrain.
- Weather visualisation.
- Storm tracking.
- Lightning.
- Performance improvements.
- Bug fixes.
- Data provider changes.
- Security improvements.
- Camera controls.
- Map layers.
- New visual effects.

Application-specific interface changes may remain independent where appropriate.

Every shared SkyView change must be:

1. Implemented in the shared architecture.
2. Tested within the Weather application.
3. Tested within standalone SkyView.
4. Checked for regressions in both applications.
5. Included in a coordinated release.

Both production applications should use the same approved SkyView engine version.

Establish automated workflows to build, test and coordinate releases across both repositories.

Implement release checks that detect incompatible or mismatched engine versions.

GitHub Pages deployments across separate repositories may not become live at exactly the same instant. Design the release process to minimise this transition period and ensure that temporary version differences do not break either application.

Establish coordinated rollback procedures.

Document these permanent requirements in:

- Both repository README files.
- AGENTS.md files or equivalent permanent agent instructions.
- Architecture documentation.
- Development documentation.
- Release and deployment documentation.

Future development agents must understand the relationship between the two applications.

---

## 6. Overall visual design philosophy

The animated scenery is one of the existing Weather application's greatest strengths.

The interface must complement the scenery rather than obscure it.

The overall experience should feel:

- Premium.
- Cinematic.
- Immersive.
- Modern.
- Intuitive.
- Responsive.
- Visually consistent.
- Entertaining without becoming distracting.
- Sophisticated without becoming unnecessarily complicated.

Avoid excessive cards, oversized containers, unnecessary borders, excessive gradients, cluttered controls and generic dashboard styling.

Use appropriate transparency, subtle glass effects, restrained shadows, consistent typography and carefully considered spacing.

Increase sophistication behind the scenes while simplifying what the user sees.

Do not sacrifice readability for visual effects.

---

## 7. Weather application — desktop layout

Review and substantially improve the desktop layout.

The desktop version must not simply be an enlarged mobile interface.

Take advantage of the available screen width and height while maintaining an unobstructed view of the animated environment.

Explore a layout incorporating:

- Location selection and primary navigation at the top.
- Current temperature and primary weather conditions towards the upper left.
- Important secondary weather information towards the upper right.
- A compact hourly forecast towards the bottom.
- A largely unobstructed central scenery area.
- Additional weather information available through scrolling, expandable panels or dedicated views.

These are design principles rather than rigid positioning requirements.

Use your judgement to achieve the best visual result.

### Protect the animated scenery

Pay particular attention to the positioning of theme-specific characters, buildings, scenery and animations.

For example:

- Do not cover the fisherman in the Murray River theme.
- Do not cover the UFO or sheep in the alien theme.
- Do not obscure important mining structures in the Central Goldfields theme.
- Do not hide the entertaining or distinctive elements of other existing themes.

Investigate theme-aware interface positioning and safe areas where appropriate.

Ensure the weather interface remains readable regardless of the background, time of day or weather conditions.

### Immersive display mode

Introduce an optional scenery-only mode that temporarily minimises the weather interface.

Consider a dedicated ambient display mode suitable for:

- Desktop monitors.
- Secondary displays.
- Televisions.
- Large wall-mounted screens.

The ambient display should optionally show a discreet clock, current temperature, location and weather conditions.

Important severe weather warnings must remain accessible and should not be inadvertently hidden by immersive display modes.

---

## 8. Mobile and tablet experience

Review the entire mobile and tablet experience independently of the desktop layout.

Prioritise immediate access to:

- Current temperature.
- Today's maximum and minimum.
- Rainfall probability.
- Upcoming rainfall.
- Weather warnings.
- Hourly forecasts.
- Radar.
- SkyView.

Investigate and implement where appropriate:

- Swiping between favourite locations.
- Expandable weather information.
- Tapping individual forecast hours for detailed information.
- Intuitive gestures that do not conflict with scrolling or navigation.
- Appropriate touch target sizes.
- Haptic feedback on supported devices.
- Persistent location, theme and display preferences.
- Predictable back-button behaviour.
- Remembered scroll positions.
- Smooth transitions between sections.
- Efficient navigation without unnecessary loading screens.

Ensure both applications work correctly on:

- Small mobile phones from 320px wide.
- Standard iPhones and Android phones.
- Large mobile phones.
- Mobile landscape orientation.
- Tablets in portrait and landscape.
- Laptops.
- Desktop computers.
- Ultrawide monitors.
- Large television displays.

There must be no unintended horizontal scrolling, overlapping controls, clipped content or inaccessible buttons.

---

## 9. Graphical and atmospheric enhancements

Conduct a detailed review of the current graphical implementation.

Improve existing visual effects without unnecessarily increasing resource usage.

### Lighting

Investigate and improve:

- Natural-looking sunlight.
- Dynamic lighting based on actual time of day.
- Sunrise and sunset colours.
- Golden-hour lighting.
- Twilight transitions.
- Moonlight.
- Ambient lighting.
- Realistic shadows where supported.
- Cloud shadows where practical.
- Reflections on water and wet surfaces.
- Seasonal lighting differences.

### Clouds

Improve:

- Multiple cloud layers.
- Different cloud movement speeds.
- More natural cloud shapes.
- Appropriate cloud density.
- Cloud movement reflecting wind direction where suitable data is available.
- Different cloud appearances for clear, partly cloudy, overcast and stormy conditions.
- Dramatic storm formations.
- Smooth cloud transitions.

### Rain and storms

Improve:

- Rain intensity reflecting actual weather conditions.
- Different appearances for drizzle, light rain, moderate rain and heavy rain.
- Wind-driven rainfall.
- Puddles and wet surfaces.
- Water ripples.
- Lightning illumination of the surrounding environment.
- Thunderstorm cloud formations.
- Smooth transitions between dry and wet conditions.
- Environmental responses to prolonged rainfall where appropriate.

Distinguish simulated atmospheric effects from actual observed lightning events.

Do not imply that decorative lightning animations represent real detected strikes.

### Wind

Connect environmental animation to real wind conditions where appropriate.

Consider:

- Tree movement.
- Grass movement.
- Flags.
- Dust.
- Leaves.
- Water movement.
- Cloud movement.
- Theme-specific objects.

Avoid excessive movement during calm conditions.

### Fog and visibility

Improve the representation of:

- Morning mist.
- Ground fog.
- Reduced visibility.
- Atmospheric haze.
- Smoke where supported by reliable weather or air-quality data.

### Snow and frost

Improve or introduce appropriate effects for:

- Snowfall.
- Snow accumulation.
- Frost.
- Frozen surfaces.
- Melting snow.
- Cold-weather atmospheric conditions.

Only display these effects when appropriate to the selected location, weather conditions or clearly identified artistic theme.

### Night sky

Where technically practical, incorporate:

- Accurate moon phases.
- Moon position.
- Sunrise and sunset times.
- Moonrise and moonset.
- Star visibility.
- Appropriate sky brightness.
- Cloud obstruction of stars and the moon.
- Seasonal astronomical changes.
- Accurate star positioning.
- Planetary visibility.

Use reliable astronomical calculations or suitable free data sources.

### Environmental depth

Improve the sense of depth through:

- Foreground, middle-ground and background layers.
- Atmospheric perspective.
- Subtle parallax.
- Appropriate movement speeds at different distances.
- Natural terrain transitions.

Do not introduce graphical effects that significantly degrade mobile performance.

---

## 10. Living Worlds — animated themes

Consider introducing **Living Worlds** as the name for the animated theme experience.

These should be more than backgrounds or ordinary colour schemes.

Each theme should feel like a small living environment that responds to real weather conditions, time of day, seasons and occasional random events.

Audit and enhance every existing theme individually.

Preserve each theme's identity, existing characters, animations, humorous elements and distinctive visual features.

### Central Goldfields theme

Develop an environment that reflects Maryborough and the Central Goldfields region of Victoria, Australia.

Consider incorporating:

- Historic gold mining structures.
- Mining poppet heads.
- Old mining machinery.
- Australian eucalyptus trees.
- Native bushland.
- Dry grass.
- Dusty tracks.
- Historic prospectors.
- Kangaroos.
- Cockatoos and other Australian wildlife.
- Seasonal vegetation changes.
- Morning frost.
- Winter fog.
- Summer heat.
- Dry conditions.
- Realistic Australian sunsets.
- Occasional mining-related activities.

Make this recognisably Central Victorian rather than a generic Australian outback environment.

### Murray River theme

Preserve and improve the existing fisherman and other distinctive elements.

Consider:

- Flowing river water.
- Realistic water reflections.
- Fishing line movement.
- Fish occasionally jumping.
- Passing boats.
- Ducks and other waterbirds.
- River red gums.
- Houseboats.
- Occasional campfires.
- Morning mist over the river.
- Subtle wildlife activity.
- Characters responding to weather conditions.

### Alien and UFO theme

Preserve the existing UFO and sheep interactions.

Expand the entertaining aspects through occasional events such as:

- UFO flyovers.
- Sheep abductions.
- Mysterious lights.
- Unusual nighttime activity.
- Alien characters.
- Humorous environmental interactions.
- Rare and unexpected events.

These should remain playful and unpredictable rather than constantly occurring.

### All other existing themes

Perform the same individual review of every existing theme.

Do not remove or replace existing themes simply because new themes are being developed.

Identify opportunities to improve their graphics, character behaviour, atmospheric effects, environmental detail and entertainment value.

### Potential additional themes

After improving the existing themes, investigate opportunities for additional environments such as:

- Australian Coast.
- Prehistoric World.
- Alpine Snowfields.
- Tropical Rainforest.
- Australian Outback.
- Futuristic City.
- Space Colony.
- Countryside Farm.
- Underwater World.

Do not prioritise creating new themes over improving existing ones.

### Living environment behaviour

Introduce an efficient shared system for managing:

- Wildlife.
- Characters.
- Vehicles.
- Environmental movement.
- Time-dependent activities.
- Weather-dependent activities.
- Seasonal changes.
- Rare random events.
- Hidden Easter eggs.

Examples include characters seeking shelter during rain, wildlife becoming more active at dawn or dusk, and occasional humorous events.

Consider allowing users to interact with certain characters or environmental objects by tapping or clicking them.

Introduce occasional rare events that users may only see once every few hours or days.

Consider seasonal Easter eggs for:

- Christmas.
- Halloween.
- New Year's Eve.
- Easter.
- Other appropriate occasions.

These events must not interfere with core weather functionality.

---

## 11. Weather data and accuracy

Perform a complete audit of all existing weather data providers.

Document:

- Current data sources.
- Available variables.
- Update frequencies.
- Geographic coverage.
- Forecast resolution.
- Rate limits.
- Licensing requirements.
- Reliability.
- Known limitations.
- Fallback arrangements.
- Any associated costs.

Investigate suitable free and open data sources, particularly those relevant to Australia.

Consider sources including:

- Bureau of Meteorology.
- Open-Meteo.
- Australian government open-data services.
- Publicly available satellite imagery.
- Public weather observation networks.
- Suitable astronomical data sources.
- Other reputable meteorological providers.

Do not assume a data source is free to redistribute simply because its information is publicly accessible.

Verify licensing, attribution, usage conditions, technical reliability and any restrictions on commercial or public use.

Clearly distinguish between:

- Observed conditions.
- Modelled current conditions.
- Forecast conditions.
- Estimated conditions.
- Historical observations.
- Simulated graphical effects.

Display the last successful update time and relevant data source information.

Do not present stale information as live.

Do not manufacture missing weather values.

Where multiple providers are available, investigate whether intelligently comparing their forecasts can improve reliability.

Avoid blindly averaging incompatible datasets.

Investigate forecast confidence and uncertainty where reliable supporting data is available.

---

## 12. Weather functionality improvements

Audit existing weather features and enhance or introduce the following where reliable data is available:

- Current temperature.
- Apparent temperature.
- Daily maximum and minimum.
- Hourly temperature forecasts.
- Extended daily forecasts.
- Rainfall probability.
- Expected rainfall amount.
- Rainfall intensity.
- Rainfall accumulation.
- Next expected rainfall.
- Near-term rainfall predictions.
- Wind speed.
- Wind direction.
- Wind gusts.
- Humidity.
- Dew point.
- Atmospheric pressure.
- Pressure trends.
- Visibility.
- Cloud coverage.
- UV index.
- Sun protection times.
- Sunrise and sunset.
- Moonrise and moonset.
- Moon phases.
- Air quality.
- Smoke conditions.
- Pollen forecasts.
- Historical rainfall.
- Historical temperature comparisons.
- Official weather warnings.
- Lightning information.
- Forecast uncertainty.

Do not overwhelm users by displaying every metric on the primary screen.

Organise information logically and make detailed information available when requested.

Improve weather icons and ensure they remain visually consistent throughout both applications.

Official severe weather warnings must receive appropriate prominence.

Do not replace official warnings with generated summaries or independently calculated warning classifications.

---

## 13. Intelligent weather summaries

Introduce or enhance a concise, intelligent weather summary system.

Instead of simply presenting weather statistics, explain what the weather means for the user's day.

Example:

"A warm and mostly sunny afternoon. Winds will strengthen around 4 pm, with a chance of showers later this evening. Conditions are most favourable for outdoor activities before 3 pm."

Generate summaries using actual available weather data.

Consider including:

- Significant temperature changes.
- Upcoming rainfall.
- Wind changes.
- Thunderstorm potential.
- Unusually hot or cold conditions.
- Frost potential.
- UV exposure.
- Significant differences from yesterday.
- Important changes expected tomorrow.
- The most notable weather event expected during the coming week.

Avoid generic repetitive summaries.

Use natural Australian English.

The summary system must not invent weather conditions, overstate certainty or replace official weather warnings.

Investigate a deterministic, data-driven summary engine before introducing external AI services or associated costs.

---

## 14. Best Time To — activity planning

Develop a dedicated weather-based activity planning feature called **Best Time To**.

Use hourly and daily forecasts to identify suitable weather windows for everyday activities.

Consider:

- Walking.
- Running.
- Cycling.
- Outdoor exercise.
- Gardening.
- Mowing the lawn.
- Drying washing.
- Washing the car.
- Fishing.
- Camping.
- Barbecues.
- Picnics.
- Outdoor photography.
- Stargazing.
- Dog walking.
- Outdoor events.

For each activity, provide:

- Recommended time window.
- Suitability rating.
- Short explanation.
- Relevant weather conditions.
- Alternative times if conditions are unsuitable.

Develop a transparent scoring system based on relevant variables such as temperature, wind, rain, humidity, UV and cloud cover.

Different activities should use different scoring criteria.

For example:

- Stargazing should consider cloud cover, moon brightness and darkness.
- Drying washing should consider humidity, temperature, wind and rainfall.
- Cycling should consider wind, temperature, rain and visibility.
- Outdoor exercise should consider heat, humidity, UV, wind and severe weather warnings.

Allow users to select their preferred activities so the interface does not become cluttered.

Treat activity ratings as practical estimates rather than guarantees of safety.

Severe weather warnings and hazardous conditions should override otherwise favourable activity ratings.

---

## 15. Radar improvements

Conduct a comprehensive review of the existing radar implementation.

Improve usability, appearance, loading performance and reliability.

Investigate and implement where supported:

- Automatic centring on the selected location.
- Configurable distance rings.
- Smooth radar playback.
- Playback speed controls.
- Clear timestamps.
- Historical radar playback.
- Future radar predictions where reliable data is available.
- Rainfall intensity legends.
- Storm movement indicators.
- Estimated rain arrival times.
- Lightning overlays.
- Satellite cloud overlays.
- Temperature layers.
- Wind layers.
- Location markers.
- Full-screen radar.
- Tap or click anywhere to retrieve local weather information.

Ensure users can easily distinguish observed radar from forecast radar.

Rain arrival estimates must include appropriate uncertainty and should not imply false precision.

Investigate ways to make radar animations smooth without excessive network usage.

---

## 16. SkyView — comprehensive graphical and functional upgrade

SkyView is one of the most important features of this project.

All core improvements in this section must be available in both the integrated Weather version and the standalone SkyView application.

Perform a detailed audit of its current implementation, including:

- Graphics engine.
- Terrain.
- Weather layers.
- Aircraft tracking.
- Flight searches.
- Camera controls.
- Compass.
- Orbit controls.
- Storm tracking.
- Graphics settings.
- Data providers.
- Rendering performance.
- Memory usage.

Preserve all existing working functionality.

### Terrain and geography

Investigate and improve:

- More detailed terrain elevation.
- Mountains, hills and valleys.
- Accurate coastlines.
- Rivers and lakes.
- Improved geographical textures.
- Optional satellite imagery.
- Town and city labels.
- Roads.
- Optional 3D buildings at suitable zoom levels.
- Geographical points of interest.

Investigate free terrain, elevation and building data from reputable open-data sources.

Consider OpenStreetMap and suitable digital elevation models.

Investigate Australian open geographical datasets where appropriate.

Use level-of-detail techniques so unnecessary geographical detail is not rendered when viewing large areas.

### Atmospheric visualisation

Investigate and improve:

- Cloud rendering.
- Real satellite cloud overlays.
- Volumetric or pseudo-volumetric clouds.
- Storm cloud formations.
- Estimated cloud heights where supported.
- Atmospheric haze.
- Fog.
- Rainfall visualisation.
- Snowfall visualisation.
- Wind particle animation.
- Temperature overlays.
- Pressure overlays.
- Day and night transitions.
- Earth's day/night boundary.
- Nighttime city lights.
- Atmospheric glow.
- Realistic sunrise and sunset from different viewing altitudes.

Clearly distinguish artistic visualisations from measured or modelled meteorological data.

### Lightning and storms

Investigate reliable free lightning data sources and their limitations.

Where supported, display:

- Recent lightning strikes.
- Strike age.
- Lightning activity clusters.
- Storm locations.
- Estimated storm direction.
- Estimated storm movement speed.
- Historical storm movement.
- Relevant weather warnings.
- Storm intensity information where reliable data supports it.

Do not display simulated lightning as real-world detected lightning.

### Aircraft tracking

Audit and improve existing aviation functionality.

Where supported by available data sources, consider:

- Aircraft trails.
- Aircraft heading.
- Aircraft altitude.
- Ground speed.
- Vertical speed.
- Flight identification.
- Aircraft type.
- Departure and destination information.
- Selected aircraft tracking.
- Smooth aircraft movement between updates.
- Clear aircraft information panels.
- Search improvements.
- Appropriate aircraft models.
- Altitude-based visualisation.
- Aircraft filtering.
- Airport information.
- Improved aircraft selection.

Do not invent missing aircraft information.

Do not present interpolated or extrapolated positions as exact observations.

Clearly communicate data age and coverage limitations.

### Camera and navigation

Improve:

- Orbit controls.
- Zoom.
- Panning.
- Compass behaviour.
- Camera transitions.
- Location flyovers.
- Camera reset.
- Selected location focus.
- Ground-level or low-altitude viewing.
- Full-screen viewing.
- Touch gestures.
- Keyboard and mouse controls.
- Aircraft-following camera.
- Cinematic camera movement.

Consider an optional cinematic exploration mode.

Avoid disorienting camera movement and respect reduced-motion preferences.

### Weather timeline

Investigate a unified timeline allowing users to:

- Replay historical weather.
- View current conditions.
- Explore future forecast conditions.
- Adjust playback speed.
- Pause and resume.
- Jump to specific times.

Ensure all active weather layers display compatible timestamps or clearly communicate differences.

Do not imply that live aircraft positions represent historical or future aircraft positions when the weather timeline is changed.

### Layer management

Create or improve a clean and intuitive layer management system.

Allow users to independently enable or disable available layers, including:

- Terrain.
- Satellite imagery.
- Buildings.
- Roads.
- Location labels.
- Clouds.
- Rainfall.
- Lightning.
- Wind.
- Temperature.
- Pressure.
- Aircraft.
- Aircraft trails.
- Storm tracking.
- Weather warnings.
- Day/night visualisation.

Group related layers logically.

Avoid overwhelming the user with excessive controls.

Remember layer preferences.

---

## 17. Standalone SkyView — independent application experience

The standalone SkyView application must have its own identity, navigation, branding and user experience.

It must not simply be the Weather application with its other tabs hidden.

When launched, it should take the user directly into SkyView.

Design it as a dedicated immersive 3D world exploration, aviation and atmospheric visualisation application.

Make maximum use of available screen space.

Consider the quality and usability of established 3D Earth, aviation tracking and weather visualisation applications for inspiration, without directly copying their designs.

### Standalone interface

Consider:

- A full-screen interactive world.
- Minimal, unobtrusive controls.
- Collapsible information panels.
- Universal location and flight search.
- Dedicated layer selector.
- Weather timeline.
- Camera controls.
- Compass.
- Favourite locations.
- Aircraft information panels.
- Storm information panels.
- Graphics quality controls.
- Full-screen mode.
- Cinematic exploration mode.
- Optional interface-free viewing.

Avoid covering large areas of the 3D environment with unnecessary interface elements.

Ensure the interface adapts intelligently to desktop, mobile, tablet and ultrawide displays.

### Branding

Develop a distinctive premium identity for SkyView.

Include:

- SkyView logo.
- Application icon.
- Consistent typography.
- Appropriate colour palette.
- Loading experience.
- Splash screen.
- Favicon.
- Application metadata.
- Social sharing preview imagery.
- Installation imagery.

Maintain a recognisable relationship with the Weather application without requiring identical branding.

---

## 18. SkyView viewing modes

Investigate introducing dedicated viewing presets that configure the shared engine for different purposes.

### Explore

A general-purpose interactive 3D world experience with:

- Terrain.
- Geography.
- Towns and cities.
- Optional buildings.
- Geographical exploration.

### Aviation

An aircraft-focused experience featuring:

- Live aircraft.
- Flight searches.
- Aircraft trails.
- Altitude information.
- Selected aircraft tracking.
- Airports where supported.

### Weather

A meteorological experience featuring:

- Clouds.
- Rainfall.
- Temperature.
- Wind.
- Atmospheric conditions.
- Weather systems.

### Storm Watch

A focused view of:

- Storm activity.
- Radar.
- Lightning.
- Storm movement.
- Official weather warnings.

Only display these features where reliable data is available.

### Cinematic

An immersive viewing experience featuring:

- Minimal controls.
- Smooth camera movement.
- Visually impressive scenery.
- Optional automated exploration.

### Night Earth

A nighttime-focused experience featuring:

- City lights.
- Moonlight.
- Atmospheric effects.
- Earth's day/night boundary.

These modes must be presets of the same underlying SkyView engine rather than separate implementations.

Allow users to customise active layers within each mode.

Where appropriate, make these modes available within integrated SkyView in the Weather application as well.

---

## 19. Preserve integrated SkyView

SkyView must remain fully functional within the existing Weather application.

Do not replace integrated SkyView with an external link.

Users must continue to access SkyView without leaving the Weather application.

Preserve all existing SkyView functionality, settings, controls and features.

The integrated version must receive the same core graphical and functional improvements as the standalone version.

The integrated interface may be adapted to suit the Weather application's navigation and layout.

Include an unobtrusive option to open standalone SkyView for users who want a dedicated experience.

---

## 20. Connection between applications

The two applications should complement each other.

Include an appropriate option within standalone SkyView to open the full Weather application.

Investigate deep linking between applications.

Examples:

- Opening SkyView from Weather should optionally retain the selected location.
- Selecting a town in SkyView should allow users to open its detailed weather forecast.
- Opening a storm in SkyView should allow users to view relevant weather information.
- Opening an aircraft or location link should restore the relevant view where supported.
- Shared links should optionally preserve appropriate camera positions, viewing modes or selected layers.

Use a consistent and documented URL parameter structure.

Validate all URL parameters.

Do not include sensitive information in URLs.

### Shared preferences

Investigate appropriate methods for sharing relevant user preferences, including:

- Favourite locations.
- Selected location.
- Temperature units.
- Wind speed units.
- Time format.
- Graphics quality.
- SkyView layer preferences.
- Reduced-motion preferences.
- Selected viewing mode.

Maintain separate preferences where appropriate for individual application interfaces.

Important: the Weather and standalone SkyView applications will have different GitHub Pages origins.

Ordinary browser local storage cannot automatically be shared between these separate origins.

Do not assume that existing local storage will synchronise between the applications.

Investigate secure, privacy-conscious alternatives such as:

- Passing selected non-sensitive preferences through validated deep links.
- Optional preference import and export.
- Explicit user-authorised synchronisation.
- Existing suitable shared infrastructure if available.

Do not introduce unnecessary accounts, paid infrastructure or complex synchronisation systems without justification.

Preserve existing preferences during migration.

---

## 21. Independent PWA installation

Both applications should remain independently installable as Progressive Web Apps where supported.

Standalone SkyView must have its own:

- Application name.
- Application icon.
- Manifest.
- Manifest identifier.
- Launch URL.
- Splash screen.
- Service worker.
- Cache names.
- Application scope.
- Home-screen installation experience.
- Standalone display behaviour.

The Weather application must remain independently installable.

Ensure installing, updating or removing one application does not unintentionally interfere with the other.

Test installation and updates on supported desktop and mobile browsers.

Do not allow service workers to serve incompatible combinations of application shells and engine versions.

---

## 22. Shared data and resource efficiency

Avoid unnecessarily duplicating data requests, assets and processing logic.

Where practical, establish shared mechanisms for:

- Weather data retrieval.
- Aviation data retrieval.
- Terrain resources.
- Satellite imagery.
- Shared graphical assets.
- Data caching.
- Request deduplication.
- Provider rate-limit management.
- Error handling.
- Data freshness.
- Offline functionality.

Ensure opening both applications simultaneously does not cause excessive API usage or resource consumption.

Investigate appropriate coordination mechanisms where beneficial.

Recognise the limitations of browser coordination and caching across different origins.

Do not introduce a paid backend or additional ongoing costs without approval.

---

## 23. Navigation and information architecture

Review the entire navigation structure of both applications.

For the Weather application, consider organising functionality into clear primary experiences such as:

- Weather.
- Forecast.
- Radar.
- SkyView.
- Living Worlds.
- Extras.

These names and groupings are suggestions rather than mandatory navigation labels.

Determine the best structure after auditing the existing application.

Standalone SkyView should have navigation specifically designed around its 3D exploration experience.

Keep frequently used functionality immediately accessible.

Avoid:

- Duplicated navigation.
- Unnecessarily nested menus.
- Oversized controls.
- Confusing back-button behaviour.
- Inconsistent interaction patterns.
- Unnecessary interruptions to the graphical experience.

---

## 24. Games, entertainment and extras

Preserve all existing entertainment features, including:

- Daily word games.
- Fortunes.
- Magic 8-ball.
- Mind Reader.
- Existing to-do functionality.
- Other existing extras.

Consider organising these into a dedicated Extras or Fun Zone section without making them difficult to access.

Do not allow entertainment features to clutter the primary weather interface.

Investigate additional weather-related entertainment, including:

- Guess tomorrow's maximum temperature.
- Guess tomorrow's rainfall.
- Daily weather trivia.
- Weather prediction challenges.
- Hidden theme achievements.
- Discoverable Easter eggs.

Where practical, allow users to compare previous predictions against actual recorded observations.

Do not require users to create an account simply to enjoy basic entertainment features.

---

## 25. Performance optimisation

Performance is a major priority.

Both applications must remain fast and responsive despite increasingly sophisticated graphics.

Audit:

- Initial loading time.
- JavaScript execution.
- Network requests.
- API response times.
- Asset sizes.
- Image compression.
- Texture sizes.
- Graphics rendering.
- Frame rates.
- Memory usage.
- CPU usage.
- GPU usage.
- Mobile battery consumption.
- Background activity.
- Event listeners.
- Animation loops.
- Memory leaks.
- Graphics context recovery.

Implement appropriate optimisations, including:

- Lazy loading.
- Code splitting.
- Asset compression.
- Efficient caching.
- Texture optimisation.
- Reusable graphical objects.
- Object pooling where beneficial.
- Level-of-detail rendering.
- Frustum culling where supported.
- Reduced off-screen rendering.
- Efficient animation scheduling.
- Pausing unnecessary animations when the application is hidden.
- Loading unused themes only when required.
- Loading SkyView resources only when needed within the Weather application.
- Cancelling obsolete network requests.
- Preventing duplicate API requests.
- Intelligent data refresh intervals.
- Removing unused dependencies after confirming they are unnecessary.

### Adaptive graphics

Investigate an automatic adaptive graphics system.

The system should detect performance limitations and adjust suitable graphics settings dynamically.

Consider graphics presets:

- Automatic.
- Battery Saver.
- Low.
- Medium.
- High.
- Ultra.

Users should retain the ability to manually override automatic graphics settings.

Avoid continuously changing graphics quality in a distracting manner.

### Performance targets

Aim for:

- Cached essential weather information visible in approximately one second or less.
- Uncached essential weather information visible within approximately two to three seconds on a good connection.
- Smooth animation targeting 60 FPS on capable hardware.
- Stable, usable performance on lower-powered devices.
- Minimal unnecessary battery consumption.
- No progressive memory leaks during extended use.
- Responsive SkyView controls during asset loading.

These are performance targets, not reasons to display inaccurate information or hide loading failures.

Measure actual performance before and after implementation.

---

## 26. Offline behaviour and reliability

Improve resilience against poor connectivity and unavailable data providers.

Implement or verify:

- Cached weather information.
- Clear last-updated timestamps.
- Offline indicators.
- Automatic recovery when connectivity returns.
- Appropriate request timeouts.
- Controlled retry behaviour.
- Reliable fallback providers where available.
- Clear unavailable-data states.
- Protection against corrupted or incomplete API responses.
- Graceful degradation when individual features fail.

If aircraft data becomes unavailable, for example, weather and terrain functionality should continue working.

If terrain data becomes unavailable, preserve appropriate alternative visualisation where possible.

Do not allow a single unavailable service to break either application.

Ensure service workers and caching do not cause users to become permanently stuck on outdated versions.

---

## 27. Accessibility and readability

Improve accessibility throughout both applications.

Include:

- Readable text sizes.
- Appropriate contrast.
- Keyboard navigation.
- Visible keyboard focus.
- Accessible labels.
- Screen-reader support where practical.
- Reduced-motion support.
- Appropriate touch target sizes.
- Colour-blind-friendly weather legends.
- Information conveyed through more than colour alone.
- Clear warning messages.
- Accessible alternatives for important graphical information.

Ensure weather information remains readable over bright skies, dark skies, storms, snow and other changing environments.

Do not allow decorative effects to compromise readability.

Provide alternatives to flashing effects and respect relevant accessibility preferences.

---

## 28. Personalisation

Review existing settings and preferences.

Consider allowing users to customise:

- Favourite locations.
- Preferred theme.
- Automatic or manual theme selection.
- Graphics quality.
- Temperature units.
- Wind speed units.
- Rainfall units.
- Time format.
- Preferred weather metrics.
- Favourite activities.
- SkyView layers.
- SkyView viewing modes.
- Animation intensity.
- Ambient display settings.
- Sound effects.
- Reduced-motion preferences.

Consider optional automatic theme rotation based on time of day, season or user preference.

Any new settings must be logically organised and easy to understand.

Preserve existing preferences during updates.

Use appropriate Australian defaults, including Celsius, kilometres per hour and millimetres of rainfall, while respecting existing user preferences.

---

## 29. Security, privacy and data management

Review both applications for:

- Exposed credentials.
- Insecure API keys.
- Unnecessary permissions.
- Unsafe third-party dependencies.
- Excessive location-data collection.
- Insecure external requests.
- Unnecessary tracking.
- Unsafe handling of user-generated content.
- Storage and caching issues.
- Unsafe cross-origin communication.
- Insecure deployment workflows.
- Excessive GitHub repository permissions.

Request location permission only when necessary and explain its purpose.

Do not introduce unnecessary tracking or collect personal information without approval.

Do not expose private credentials in publicly accessible GitHub Pages files.

Use appropriately scoped credentials and secure GitHub Actions secrets where necessary.

Respect licensing and attribution requirements of all external data sources.

---

## 30. Versioning and coordinated releases

Establish a shared development and release workflow.

Use a shared SkyView engine version number.

The Weather and standalone SkyView applications may have their own application interface version numbers, but both must identify the shared engine version they are running.

Include version and build information in an appropriate About or diagnostics section.

Establish:

- Automated builds.
- Automated regression testing where practical.
- Shared engine compatibility checks.
- Coordinated release workflows.
- Versioned graphical assets.
- Cache invalidation.
- Deployment verification.
- Release documentation.
- Coordinated rollback procedures.

Build and test both applications before releasing either application when shared engine changes are involved.

Prevent incompatible combinations of application shells, shared assets and engine versions.

If a deployment fails, ensure the other application remains functional and establish a clear recovery or rollback process.

---

## 31. Development stages

Complete the work in controlled stages.

### Stage 1 — Comprehensive audit

- Audit all existing functionality.
- Document existing architecture.
- Establish performance baselines.
- Identify missing, duplicated and broken features.
- Review data providers.
- Identify technical risks.
- Review existing GitHub and Jukebox hosting arrangements.
- Investigate the preferred SkyView organisation name.
- Create a backup and rollback plan.
- Establish isolated preview environments.

### Stage 2 — Shared architecture and independent SkyView foundation

- Design the shared SkyView architecture.
- Modularise the existing SkyView engine safely.
- Establish the independent GitHub organisation and repository where available and authorised.
- Create the standalone SkyView application shell.
- Connect both applications to the shared engine.
- Establish versioning and coordinated build workflows.
- Verify that integrated SkyView remains fully functional.

### Stage 3 — Interface and usability

- Improve Weather desktop layout.
- Improve mobile and tablet layouts.
- Refine navigation.
- Improve typography and spacing.
- Improve accessibility.
- Preserve visibility of animated environments.
- Develop the independent SkyView interface and branding.

### Stage 4 — Graphics and Living Worlds

- Improve atmospheric rendering.
- Improve existing themes.
- Enhance environmental behaviour.
- Introduce appropriate rare events.
- Improve animation efficiency.
- Improve lighting, clouds, water, vegetation and weather effects.

### Stage 5 — Weather intelligence

- Improve weather data reliability.
- Enhance forecasts and weather metrics.
- Implement intelligent summaries.
- Develop Best Time To.
- Improve weather warnings and uncertainty communication.

### Stage 6 — Radar and shared SkyView enhancements

- Improve radar.
- Enhance terrain and atmosphere.
- Improve aviation functionality.
- Investigate lightning data.
- Improve camera controls.
- Develop timeline and layer management improvements.
- Introduce SkyView viewing modes.
- Verify improvements in both applications.

### Stage 7 — Application integration and installation

- Implement cross-application navigation.
- Implement deep linking.
- Investigate preference synchronisation.
- Establish independent PWA installation.
- Verify application scope and cache behaviour.

### Stage 8 — Performance and reliability

- Optimise rendering.
- Optimise network usage.
- Implement adaptive graphics.
- Improve caching and offline behaviour.
- Address memory and battery consumption.
- Test simultaneous application usage.

### Stage 9 — Comprehensive testing

- Test all supported devices and screen sizes.
- Test existing and new features.
- Conduct regression testing.
- Test poor network conditions.
- Test unavailable data providers.
- Test extreme weather display states.
- Test extended usage.
- Test shared engine compatibility.
- Test independent installation.
- Resolve identified issues.

### Stage 10 — Final review

Prepare both completed preview applications for my review.

Do not deploy either application to production until I have explicitly approved the coordinated release.

---

## 32. Comprehensive testing requirements

Do not assume something works simply because the code compiles.

Test the actual rendered applications.

### Weather conditions

Test:

- Clear daytime.
- Clear nighttime.
- Sunrise.
- Sunset.
- Partly cloudy.
- Overcast.
- Drizzle.
- Heavy rain.
- Thunderstorms.
- Fog.
- Frost.
- Snow.
- Extreme heat.
- Strong winds.

Use controlled test data where necessary and clearly distinguish it from live conditions.

Test every existing theme under different weather conditions and times of day.

### Screen sizes

Test desktop widths including:

- 1024px.
- 1280px.
- 1440px.
- 1920px.
- Ultrawide displays.

Test mobile widths including:

- 320px.
- 375px.
- 390px.
- 430px.

Test mobile landscape, tablet portrait and tablet landscape.

Where available, test Safari, Chrome, Firefox and Edge.

### Functional testing

Verify:

- No unintended horizontal scrolling.
- No overlapping elements.
- No broken controls.
- No unreadable weather information.
- No unnecessary loading delays.
- No unexpected navigation behaviour.
- No excessive graphical resource usage.
- No unexplained console errors.
- No avoidable broken API requests.
- No lost user preferences.
- No regressions in existing functionality.

### Shared architecture testing

Verify:

- Equivalent shared SkyView functionality.
- Correct application-specific navigation.
- Appropriate preference behaviour.
- Independent PWA installation.
- Service worker isolation.
- Cache compatibility.
- Version consistency.
- Deep linking.
- Simultaneous application usage.
- Network failure recovery.
- API rate-limit handling.
- Existing Weather application functionality.
- Existing SkyView functionality.
- Coordinated release behaviour.
- Rollback procedures.

Confirm that changes to the shared engine do not require manually updating duplicated implementations.

Take screenshots of important screens and compare before-and-after experiences.

Where physical device testing is unavailable, clearly document which tests were simulated and which were actually performed.

---

## 33. Final deliverables

When the work is complete, provide:

- Working Weather application preview URL.
- Working standalone SkyView preview URL.
- Confirmed independent SkyView GitHub organisation and intended production address.
- Comprehensive summary of implemented improvements.
- Before-and-after screenshots.
- Desktop, tablet and mobile screenshots.
- Screenshots of improved themes.
- Screenshots of improved integrated SkyView.
- Screenshots of standalone SkyView.
- Shared architecture diagram.
- Documented source-code structure.
- Shared engine version information.
- Performance comparisons.
- List of existing features preserved.
- List of new features introduced.
- List of bugs fixed.
- Regression test results for both applications.
- PWA installation test results.
- Data source and licensing documentation.
- Any unresolved limitations.
- Any features requiring paid services or additional approval.
- Updated technical documentation.
- Permanent development instructions for both repositories.
- Coordinated production deployment plan.
- Tested coordinated rollback procedure.

Clearly distinguish between:

- Completed and tested functionality.
- Partially completed functionality.
- Proposed future functionality.
- Functionality blocked by unavailable data or technology.

Do not claim a feature has been implemented unless it has actually been implemented and tested.

---

## 34. Your authority and expectations

I want you to act as a:

- Senior application developer.
- Software architect.
- UI/UX designer.
- Graphics engineer.
- Meteorological data specialist.
- Geospatial visualisation specialist.
- Aviation data integration specialist.
- Performance engineer.
- GitHub deployment specialist.
- Quality assurance tester.

Use your own initiative.

Do not blindly follow every suggestion if a better technical or design solution exists.

Explain significant departures from these instructions and why your alternative is better.

If a suggested feature already exists, evaluate its quality and improve it where appropriate.

If a feature cannot be implemented reliably using available data or technology, document the limitation rather than creating misleading functionality.

Do not repeatedly stop to ask me about minor implementation decisions.

Make sensible, reversible decisions independently.

Only seek approval for:

- Significant architectural changes beyond this brief.
- Paid services or ongoing expenses.
- Destructive operations.
- Major feature removals.
- Alternative permanent GitHub organisation names.
- Account ownership or permission changes requiring my involvement.
- Production deployment.

Maintain a development checklist and progress record so the entire project can be continued reliably across multiple agent sessions.

Do not abandon earlier requirements simply because later stages introduce additional work.

---

## 35. Final project vision

The goal is not simply to add more features.

The goal is to make both applications substantially better in every meaningful way.

### Weather

I want users to enjoy opening the Weather application even when they already know what the weather is going to be.

Make it visually impressive, genuinely useful, entertaining, intelligent, reliable and exceptionally polished.

Preserve the personality and originality that make it special.

### SkyView

I want SkyView to become a visually spectacular standalone application that people can use to explore the world, follow aircraft, observe weather systems, investigate storms and enjoy immersive 3D atmospheric visualisations.

Give SkyView its own independent identity and GitHub Pages address while maintaining its full functionality within the Weather application.

### Permanent architectural principle

**Two independent applications. One shared SkyView engine. One coordinated development and release process.**

Every future SkyView improvement must benefit both applications unless I explicitly instruct otherwise.

Begin with the comprehensive audit, establish the safest shared architecture, and proceed through the development stages in isolated preview environments.

Continue working through the entire project, preserving existing functionality and testing improvements as you progress.

Do not deploy to production until both applications are ready for my review and approval.
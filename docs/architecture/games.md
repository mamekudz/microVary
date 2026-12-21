# Game development reference architecture

A shared catalog should contain stable object IDs, physical properties and state data. Orthogonal dimensions can select presentation (2D/3D/VR), platform and engine; logical behavior must not accidentally change when visual assets change. Resource IDs, sprite frames, animation timing and meshes remain declarative references resolved by target adapters.

Generate browser data/modules, Unity data/C# and Unreal data/C++ from a resolved intermediate representation. Headless simulations consume physical/state data without rendering resources. Generated source requires target-specific escaping and compilation tests. Never embed arbitrary source text from untrusted definitions.

AIGCF adapters can record catalog/spec version and selected dimensions with experiment conditions; µVary supplies data, while AIGCF owns sessions, permissions, timing and evaluation. Deterministic generation alone does not guarantee deterministic physics across engines.

Oxyd supplies evidence for model inheritance, resources and target-specific generation. Bolo Cube is located at C:/Projects/stone-cube; its README identifies Unreal as target and an additional Unity implementation. Prototype acceptance: one synthetic object with shared physics and separate 2D/3D/VR representations; compare resolved data for browser, headless, Unity and Unreal. Real game assets remain outside this repository.

# 공용 캐릭터 묶음 사본 / Shared character kit copy

- 원본 / Source: yj-yu/univ-rpg-template @ 8ca2254d4f9887eae423183192f448e67bed2a7c (campus-avatar.js, campus-style.js, avatar-gltf-loader.js, avatar-assets/)
- 고치지 않고 그대로 복사한다. 고칠 일은 템플릿에서 고친 뒤 다시 복사한다. / Copied verbatim; change the template, then copy again.
- 이 세계의 옷차림, 소품, NPC 모습은 이 폴더 밖의 설정 파일이 SCHOOL.avatar, SCHOOL.style 고리로 넣는다. / World-specific outfits come from the config file outside this folder via SCHOOL.avatar and SCHOOL.style.
- 모델: Quaternius Ultimate Modular Men/Women (CC0, avatar-assets/LICENSE-Quaternius.txt). 로더: three.js r160 GLTFLoader (MIT, avatar-assets/LICENSE-THREE.txt).

- 2026-12-09: selective compatibility patch from tested MMU `1924232fab2af2a336d9cec6e262f416837946ad` (`campus-avatar.js` blob `8edd23a5c60ecfd70317d56bfaaabd3cb160a1c1`): crowd/peer 10 s failure cooldown and asynchronous lifecycle checks only; WILD's existing shadow handling and period-specific SCHOOL settings preserved. No pinned WORLD engine files or assets changed. Existing Pages browser gate remains required.

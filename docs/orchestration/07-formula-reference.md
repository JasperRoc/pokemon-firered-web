# 07 · 公式与常量参考表（M1 金标准输入）

核验日期：2026-12-02。范围：FRLG 的 Gen3 规则，以及现代主系列 SM/USUM、SwSh/BDSP、SV；LGPE、Legends: Arceus、Legends: Z-A 有独立规则，不能仅按世代号套用普通主系列公式。本文只写参考文档，没有写业务代码、安装依赖、初始化 Git 或运行构建。

**结论：训练家加成确于 Gen7 取消；后排是 50%；延迟等级进化加成真实存在；朱紫仍有高 friendship 经验加成。** “Gen3→Gen9 成长曲线完全一致”有 Lv.1 表项例外/来源冲突，详见 §3。CONFIRMED 指来源明确支持的规则；公式推导值不是另外一次实机测量。UNCONFIRMED 不得包装成原机零误差基准。

## 0. 证据与记号

检索顺序为 pret/pokefirered、pret/pokeemerald → Bulbapedia → Smogon；Serebii 和 PKHeX 仅作交叉核验，优先级低于前述来源。pret 是公开反编译源码，现代世代规则不能从 Gen3 源码反推。源码链接固定 commit；Bulbapedia 经验页固定 revision，其余页面为访问当日版本。

普通 HTTP 访问 Bulbapedia 返回 403，已改用 Orca 浏览器成功读取正文并核对当前 URL。web 搜索工具返回服务 404；浏览器搜索结果中的 AI 概览**未作证据**。Smogon SM 研究帖首页可读，但未找到经验计算低层实现；没有下载 ROM，也未提取游戏素材。

| 标识 | 实际查阅位置 / 用途 |
|---|---|
| [P1] | FRLG Cmd_getexp（3113行）、Cmd_critcalc（1170行）、Cmd_typecalc（1274行）、ApplyRandomDmgMultiplier（1558行） |
| [P2] | FRLG CalculateMonStats（2102行）、ModifyStatByNature（6170行）、MonGainEVs（5512行）、CalculateBaseDamage（2385行） |
| [P3] / [P4] / [P5] / [P6] | FRLG 常量 / FRLG 成长表 / Emerald 成长表 / FRLG species_info 数值字段 |
| [B1] | Experience：成长表、Gain formula、各倍率、Gen5例子、取整与溢出说明 |
| [B2] / [B3] / [B4] | Exp. Share / Affection / Friendship（含 SV Effects 表） |
| [B5] / [B6] / [B7] / [B8] | EV / Hyper Training / Mint / Exp. Candy |
| [B9] / [B10] / [B11] / [B12] / [B13] | Damage / Critical hit / Move category / Stat / Pomeg Berry |
| [S1] / [S2] / [S3] | Smogon BW伤害研究 / Smogon damage-calc源码 / SM研究帖首页 |
| [K1] / [K2] | PKHeX六条完整经验表（600项）/ PK7独立HyperTrainFlags字段 |
| [R1] / [R2] / [R3] / [R4] | Serebii XY经验变更 / EV旧总页 / 经验旧总页 / SV friendship；用于记录冲突 |

`floor = Math.floor`；所有输入是非负整数，除特别写明的数学实数。非HP的`N`是整数`{90,100,110}`。

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| 截断有理数倍率 | `F(x,n,d) = floor(x*n/d)` | 本文记号；Gen3普遍使用 | CONFIRMED（源码直译） | [P1]、[P2] |
| 最接近整数，恰好.5向下 | `RD(x,n,d) = floor((2*x*n+d-1)/(2*d))`，x/n/d均为整数 | Gen5+经验后置倍率；现代多数伤害修正 | CONFIRMED（文档规则的整数等价式） | [B1]、[B9]、[S2] pokeRound |
| 最接近整数，恰好.5向上 | `RU(x,n,d) = floor((2*x*n+d)/(2*d))` | Gen5平方根1/4096量化、现代复合伤害modifier链接 | CONFIRMED（整数等价式） | [B1]、[B9] |

乘积在Number安全整数范围内才可直接计算；更大范围用BigInt整数除法。不能用Math.round替代RD，它的.5行为相反。

## 1. 八个争议点（优先结论）

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| 1. 训练家经验加成 | Gen1–6训练家战3/2、野生1；**Gen7起普通主系列取消，a=1**。Modern取消确属还原现代；相对FRLG同一笔训练家基础收益约减1/3，不能据此称全流程含缩放经验也精确减1/3 | I–VI vs VII–IX | CONFIRMED | [P1] trainer ×150/100；[B1] trainer bonus标Gen I–VI、VII+公式无a |
| 2. 后排学习装置比例 | 参战者各自100%；未参战且未濒死者各自50%，以自身Lp计算；不再按参战数平分。Gen6开关式、Gen8常驻式**比例相同** | VI–VII开启；VIII SwSh/BDSP、IX SV常驻 | CONFIRMED | [B1] s=1/2；[B2] VI–VII与Legacy；[R1] |
| 3. 到进化等级仍未进化 | **真实存在，不能写“无此机制”**。满足等级进化条件而未进化，v=4915/4096≈1.199951171875，否则1；不能给所有未最终进化形态统一加成 | VI起，含VII–IX普通主系列 | CONFIRMED（存在/世代/倍率）；特殊进化条件见U2 | [B1] v；[R1]也记载到等级未进化加成 |
| 4a. friendship与affection | Gen6至USUM是独立的两条0–255数值；friendship本身无此经验奖励；affection≥50（2心）有。Gen6 f=6/5且floor；Gen7 f=4915/4096 | VI、VII SM/USUM | CONFIRMED | [B3]心数表0/1/50/100/150/255；[B1] |
| 4b. 合并后的friendship | LGPE起独立affection移除并合并到friendship；LGPE门槛100；SwSh/BDSP/SV门槛220，f=4915/4096，未达门槛1。**Gen9朱紫未移除此经验加成**；LA不套此效果 | LGPE、VIII、IX SV | CONFIRMED | [B1]、[B3]、[B4] SV Effects；[R4]也写+20% |
| 5. 六条曲线 | Lv2–100分段公式及Lv100总值一致；Lv1不能笼统称一致：pret两套Gen3表均固定1，Bulbapedia现代/通用表为0，详§3冲突 | III–IX | CONFIRMED（Lv2–100）；UNCONFIRMED（Lv1逐代迁移时间） | [P4]、[P5]、[B1]、[K1] |
| 6. EV 252/255 | Gen3–5硬上限255、有效上限252；**Gen6起硬上限改252**，总量仍510。floor(EV/4)使旧世代252–255都贡献63；508是有效可分配点数而非硬总上限 | III–V vs VI–IX | CONFIRMED（文档；旧页冲突如下） | [P3] MAX_PER_STAT_EVS=255、MAX_TOTAL_EVS=510；[B5] Generation VI |
| 7. 极限特训 | Gen7/8最低Lv100；**Gen9 SV最低Lv50**。逐项独立标记：能力值计算将IV_eff视为31，不改原始IV、不改遗传/觉醒力量 | VII–IX SV | CONFIRMED | [B6]；[K2] HyperTrainFlags及HT_*位 |
| 8. 交换经验 | 非原训练家同语言3/2（Gen1起）；异语言Gen4起17/10、Gen5起6963/4096≈1.699951171875；原训练家1。按**游戏语言**，不是国家、机器所在地或联网方式 | I–III仅3/2；IV为3/2或17/10；V–IX为3/2或6963/4096 | CONFIRMED | [P1] FRLG无异语言分支；[B1] t |

### 已观察到的来源分歧

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| EV硬上限改动时间 | Serebii旧页写“as of Generation 7”；Bulbapedia明确写Generation VI并描述传入253+截到252。按任务优先级列Gen6文档结论，同时保留分歧；未亲验XY二进制 | VI/VII分歧 | CONFIRMED（确有冲突）；独立原机复验UNCONFIRMED | [R2] 对 [B5] |
| affection心数 | Serebii XY经验页写至少3心；Bulbapedia Experience/Affection均写2心且底层50。本文列优先级更高且有明确阈值的后者 | VI | CONFIRMED（来源冲突） | [R1] 对 [B1]、[B3] |
| 初战经验 | Serebii旧页把64×5×1.5/7估为约68且自承可差1–2；FRLG先floor(320/7)=45，再floor(45×3/2)=**67** | III FRLG | CONFIRMED（源码优先） | [R3] 对 [P1] |
| 学习装置兼参战者 | B1概括应分两次公式求值相加；FRLG源码**先加两份再乘egg/trainer/trade**。b64/L10/s1/h1/训练家兼任者得floor((45+45)×1.5)=135，分别加成只得67+67=134 | III FRLG | CONFIRMED（源码与概括不同） | [P1] 对 [B1] Gain formula |
| Gen5后置舍入文字重叠 | B1同段既写“up to Generation V”截断，又写“Generation V onward”half-down；其Gen5明确例子4339→异语言7376支持half-down，纯floor为7375。全部原机分支尚待复验 | V | CONFIRMED（示例）；UNCONFIRMED（全部分支原机复验） | [B1] Gain formula与Gen5 example |

## 2. 战斗经验公式与取整

L=被击败/捕捉者等级；Lp=接收者结算前等级；b=该物种在该规则版本的经验产出。不能跨世代盲用FRLG的b，向量中的b均显式指定。未濒死、非蛋且符合资格才有收益；Lv100不再增加EXP。

### 2.1 FRLG实际代码

s=存活参战人数，h=存活学习装置持有者数，sent/share表示本接收者两种资格。本表普通域假设s≥1；教程、通信战等特殊入口不算普通战斗。

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| 原始池 | `B=floor(b*L/7)`，确为除7 | III FRLG | CONFIRMED | [P1] calculatedExp |
| 无持有者h=0 | `participant=max(1,floor(B/s)); holder=0` | III FRLG | CONFIRMED | [P1] |
| 有持有者h>0 | `participant=max(1,floor(floor(B/2)/s)); holder=max(1,floor(floor(B/2)/h))` | III FRLG | CONFIRMED | [P1] |
| 接收者合并 | `x=(sent?participant:0)+(share?holder:0)`；兼任者取两份；在倍率前相加 | III FRLG | CONFIRMED | [P1] |
| 后置顺序 | egg→trainer→traded，每个满足者执行`x=floor(x*3/2)`，否则跳过 | III FRLG | CONFIRMED | [P1] |
| EV交互 | 后排持有者得完整物种EV，不按s/h减半；FRLG Lv100在MonGainEVs前跳过 | III FRLG | CONFIRMED | [P1]、[P2] |
| 捕捉/Lv100 | 捕捉不给经验；Lv100不再增EXP，存储封顶各曲线Lv100值 | III FRLG | CONFIRMED | [B1]、[P1]、[P2] |

### 2.2 Gen5/6/7–9的区别

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| Gen5基础 | `B0=floor(b*L/5); B1=trainer?floor(B0*3/2):B0; B=floor(B1/s)`。s=参战数，有学习装置改为参战2s或持有2h，兼任者两份分别算 | V | CONFIRMED（公开公式；分支实码见U3） | [B1]、[R3] |
| Gen5缩放 | `A=2*L+10; C=L+Lp+10; q(z)=floor(sqrt(z)*4096+0.5); num=floor(q(A)*A*A/4096); den=floor(q(C)*C*C/4096); x=floor(B*num/den)+1`。q表示数学sqrt先量化到最近1/4096，.5向上；不是直接对比值pow(2.5) | V | CONFIRMED（文档量化及floor） | [B1]，MathML中floor包含sqrt×平方；[R3] |
| Gen5后置 | `x=RD(x,tNum,tDen); x=RD(x,eNum,eDen); x=floor(x*pNum/pDen)`；默认t/e/p=1；t=3/2或6963/4096，e=3/2；BW2单次最多100000 | V | CONFIRMED（B1示例和规则）；UNCONFIRMED（全部后置分支原机复验） | [B1] |
| Gen6基础/后置 | `B0=floor(b*L/7); B1=trainer?floor(B0*3/2):B0; x=floor(B1/s)`，s参战1/后排2；依次t→e→v→f→p，通常每步RD；f特例`floor(x*6/5)`，p亦floor | VI | CONFIRMED（文档） | [B1] |
| Gen6没有等级缩放 | **返回平坦公式除7，无指数项、无+1**；不能将“Gen5+”理解成之后每代一直缩放 | VI | CONFIRMED | [B1] |
| Gen7–9缩放文档式 | `B0=floor(b*L/5); B=floor(B0/s); S=((2*L+10)/(L+Lp+10))**2.5; x=floor(B*S)+1`；s参战1/后排2；无trainer项，不平分参战人数 | VII–IX SM/USUM、SwSh/BDSP、SV普通战斗 | CONFIRMED（文档数学式/截断顺序）；机器精度UNCONFIRMED | [B1] Gain formula/Trivia |
| Gen7–9后置 | 依次`x=RD(x,tNum,tDen); x=RD(x,eNum,eDen); x=RD(x,vNum,vDen); x=RD(x,fNum,fDen); x=floor(x*pNum/pDen)`；t异语言6963/4096、egg6144/4096、v/f4915/4096；默认4096/4096 | VII–IX普通主系列 | CONFIRMED（文档） | [B1] |
| 非等等级原机整数精度 | 文档不能证明JS的**2.5对全部输入零误差；未查到SM/SwSh/SV的pow/平方根、定点表或中间位宽逐步实码；不得将Gen5 q量化直接推广 | VII–IX | UNCONFIRMED（U1） | 查过[P1]/[P2]仅Gen3、[B1]、[S3]首页，均不足以证明现代低层实现 |
| 捕捉经验 | Gen6起普通捕捉按击败同类入口结算；captureExpMultiplier<1属于项目改动；自动战斗/团体战另有规则，不在普通公式域 | VI–IX普通捕捉 | CONFIRMED | [B1]、[R1] |
| 幸运蛋 | 正常战斗经验×3/2；Gen3顺序egg→trainer→trade，现代trade→egg→v→f→p；不能自动叠到经验糖果固定面额 | II–IX有该道具的普通主系列 | CONFIRMED（战斗倍率） | [P1]、[B1]、[B8] |

**舍入例子：** L=Lp=10、b64，modern参战无加成为129，后排65，末尾+1不再减半。参战再有trade3/2、egg3/2、v与f时：129→193→289→347→416；合并全部倍率最后floor得417，差1。

**任务示例：** b64、L10、Lp7、训练家、无奖励，文档数学式为`floor(128*(30/27)**2.5)+1=167`，与野生相同；167是文档推导，U1解决前不声称实机零误差，不计入101组保守金标准。相同条件Gen3单人/无学习装置得`floor(floor(640/7)*3/2)=136`，Lp不参与。

## 3. 六条成长曲线

n为目标等级，范围1–100；E(n)为该等级累计经验门槛。下式用于n≥2。现代n=1统一0；FRLG/Emerald原始查表n=1统一1（不要把Medium Slow公式算到n=1，会得负数）。分段端点按pret书写；在50/68/98和15/36交界处与B1不等号书写不同但取值相同。

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| Erratic | `n<=50 ? floor(n**3*(100-n)/50) : n<=68 ? floor(n**3*(150-n)/100) : n<=98 ? floor(n**3*floor((1911-10*n)/3)/500) : floor(n**3*(160-n)/100)` | III–IX，n≥2 | CONFIRMED | [P4]、[P5]、[B1] |
| Fast | `floor(4*n**3/5)` | III–IX，n≥2 | CONFIRMED | [P4]、[P5]、[B1] |
| Medium Fast | `n**3`（本身整数） | III–IX，n≥2 | CONFIRMED | [P4]、[P5]、[B1] |
| Medium Slow | `floor(6*n**3/5)-15*n**2+100*n-140` | III–IX，n≥2 | CONFIRMED | [P4]、[P5]、[B1] |
| Slow | `floor(5*n**3/4)` | III–IX，n≥2 | CONFIRMED | [P4]、[P5]、[B1] |
| Fluctuating | `n<=15 ? floor(n**3*(floor((n+1)/3)+24)/50) : n<=36 ? floor(n**3*(n+14)/50) : floor(n**3*(floor(n/2)+32)/50)` | III–IX，n≥2 | CONFIRMED | [P4]、[P5]、[B1] |
| Lv1冲突 | pret FRLG/Emerald所有六组的[0]=0、[1]=1；B1称Gen3起表保证Lv1=0，通用表六组Lv1均0；PKHeX通用表亦均0。**“Gen3起一律0”与实际Gen3代码冲突** | III vs现代通用表 | CONFIRMED（冲突两侧已读）；UNCONFIRMED（Lv1从哪一代改成0） | [P4]、[P5] 对 [B1]、[K1] |

| 曲线 | Lv1现代 / FRLG | Lv5 | Lv14 | Lv50 | Lv100总经验 | 状态 | 来源 |
|---|---:|---:|---:|---:|---:|---|---|
| Erratic | 0 / 1 | 237 | 4719 | 125000 | 600000 | CONFIRMED（按所列来源口径） | [P4]、[P5]、[B1]、[K1] |
| Fast | 0 / 1 | 100 | 2195 | 100000 | 800000 | CONFIRMED | 同上 |
| Medium Fast | 0 / 1 | 125 | 2744 | 125000 | 1000000 | CONFIRMED | 同上 |
| Medium Slow | 0 / 1 | 135 | 1612 | 117360 | 1059860 | CONFIRMED | 同上 |
| Slow | 0 / 1 | 156 | 3430 | 156250 | 1250000 | CONFIRMED | 同上 |
| Fluctuating | 0 / 1 | 65 | 1591 | 142500 | 1640000 | CONFIRMED | 同上 |

复核：将上列六公式对n=1–100求值，与[K1]六张100项数组逐项比对，共600项一致（现代n=1特判0）；n≥2与pret宏一致。无业务实现参与计算，不是让被测函数给自己生成expected。

## 4. 能力值、IV、性格与现代道具

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| 有效IV | `IV_eff = hyperTrained ? 31 : originalIV`；classic忽略hyper标记；原始IV仍是0–31 | 原始IV III–IX；极限特训VII+ | CONFIRMED（机制）；classic开关是项目策略 | [P2]、[B6]、[K2] |
| HP | `floor((2*baseHP+IV_eff+floor(EV_HP/4))*L/100)+L+10` | III–IX普通主系列；非LGPE/LA独立规则 | CONFIRMED | [P2]、[B12] |
| 非HP | `raw=floor((2*base+IV_eff+floor(EV/4))*L/100)+5; stat=floor(raw*N/100)`；N=90/100/110，HP不受性格影响 | III–IX普通主系列 | CONFIRMED | [P2] CALC_STAT/ModifyStatByNature；[B12] |
| 脱壳忍者 | 最大HP恒1，不套普通HP公式；当前HP仍可因濒死为0 | III–IX | CONFIRMED | [P2] SPECIES_SHEDINJA；[B12] |
| 性格整数运算 | 使用`floor(raw*110/100)`或`floor(raw*90/100)`，中性直接raw；不要把EV/4或等级乘法的floor移到最后 | III–IX | CONFIRMED | [P2]、[B12] |
| 薄荷 | 仅改变性格对应的能力增减修正，不改实际nature；遗传、口味等仍看原性格。建议存原nature与statNature两个字段 | VIII起 | CONFIRMED（机制）；字段名为建议 | [B7] |
| 瓶盖/金瓶盖 | 普通瓶盖选一项标为Hyper Trained；金瓶盖全部符合项标记；不把原始IV写成31 | VII起；最低等级见§1 | CONFIRMED | [B6]、[K2] |
| 糖果XS/S/M/L/XL | 100 / 800 / 3000 / 10000 / 30000 EXP；固定面额本身不走击败经验的等级缩放、参战/交换/幸运蛋奖励链；项目软上限另算 | VIII SwSh起（LA无XS） | CONFIRMED（面额与固定经验）；项目软上限非原作 | [B8] |

**关于已批准方案的float64理由：** 整数写法有直接源码依据，应该保留；但“对某些合法能力值会差1”尚未找到具体例子。本次额外枚举raw=1..100000分别比较floor(raw*0.9)、floor(raw*1.1)与整数百分比，未见差异；该枚举不是普适证明，不能把未经证实的bug叙述写成事实（U6）。

## 5. EV规则及道具

下列EV向量以单项变化为单位，total包含当前项。`add=min(gain,perStatCap-current,510-total); next=current+max(0,add)`，合法旧状态不超上限。EV产出是物种数据的六项向量，通常总和1/2/3，不是“每项各给1–3”。每个符合条件接收者拿完整产出，不按EXP人数平分。

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| 击败EV | `gain[k]=species.evYield[k]`；例FRLG妙蛙种子特攻+1、绿毛虫HP+1、波波速度+1；未受道具/病毒加成 | III–IX普通系统 | CONFIRMED | [P6]、[P2]、[B5] |
| 单项/总上限 | Gen3–5为255/510；Gen6–9为252/510；计算能力用`floor(EV/4)` | III–IX | CONFIRMED | [P3]、[B5]；冲突见§1 |
| 后排EV | Gen3持有学习装置，Gen6+开启/常驻全队分配的符合者获得**完整**EV，不乘0.5；Gen5起即使Lv100也可获EV；FRLG Lv100不可 | III–IX | CONFIRMED | [P1]、[B2]、[B5] |
| 营养剂 | 基础+10；Gen3–7`next=current+max(0,min(10,100-current,510-total))`；已经≥100则不加 | III–VII | CONFIRMED | [P3] EV_ITEM_RAISE_LIMIT；[P2]道具代码；[B5] |
| 现代营养剂 | 基础+10，取消100上限；`next=current+max(0,min(10,252-current,510-total))` | VIII SwSh/BDSP、IX SV | CONFIRMED | [B5]、Serebii SwSh EV Training（正文已查） |
| 六种羽毛 | 基础+1；`next=current+max(0,min(1,cap-current,510-total))`；不受营养剂100限制；Pretty Feather不增EV | V起 | CONFIRMED | [B5] |
| 减EV树果 | Pomeg/HP、Kelpsy/Atk、Qualot/Def、Hondew/SpA、Grepa/SpD、Tamato/Spe；`next=max(0,current-10)`，不受总上限妨碍 | Emerald、V–IX普通系统 | CONFIRMED | [B5]、[B13] |
| Gen4树果特例 | `next=current>110 ? 100 : max(0,current-10)`（101–110应减10而非直接置100，故条件须用>110） | IV | CONFIRMED | [B5]、[B13] |
| FRLG减EV树果 | 不具备Emerald新增的减EV用途，不能将Emerald规则倒灌为FRLG原版 | III FRLG | CONFIRMED（按发行/机制范围） | [B5] Starting in Pokémon Emerald；[B13] |
| 病毒/强制锻炼器 | Pokérus×2，Macho Brace×2，可叠×4；只作用接收者本人的EV，不向后排传递道具效果 | III–VIII有此系统的游戏；SV无Pokérus收益 | CONFIRMED（FRLG及通用机制） | [P2]、[B5] |
| Power系列 | 各对应项额外+4（IV–VI）或+8（VII–IX）；与病毒并存时在额外值相加后×2；仍受各上限裁剪 | IV–IX | CONFIRMED（文档） | [B5] |

注：树果同时改变friendship，但本页EV向量只断言EV结果；这里没有把friendship涨幅与经验奖励混为一谈。V–IX字样不包括LA的effort levels等另行系统。

## 6. 伤害公式、分类与会心

P=有效招式威力，A/D=已经按本规则修正过的攻击/防御能力，R=85..100离散整数，L为攻击者等级。招式定额伤害、免疫、特殊招式与特性单独分支，不得强行套普通公式。以下明确给出普通伤害路径，可直接写测试；全部现代特性交互并非仅一行modifier乘积。

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| 物理/特殊来源 | Gen3按**招式当前属性**：物理Normal/Fighting/Flying/Poison/Ground/Rock/Bug/Ghost/Steel；特殊Fire/Water/Grass/Electric/Psychic/Ice/Dragon/Dark。Gen4起取招式自身category，不按属性推断 | III vs IV–IX | CONFIRMED | [P2] IS_TYPE_PHYSICAL/SPECIAL；[B11] |
| 共用初始核 | `q=floor(floor((floor(2*L/5)+2)*P*A/D)/50)`；两次除法分别floor | III–IX普通伤害 | CONFIRMED | [P2]、[B9]、[S2] |
| Gen3修正主链 | q之后依次Burn→Screen→Targets→Weather→FlashFire，每步`floor(x*num/den)`；物理分支若q=0先变1；随后+2，再Stockpile→Critical→DoubleDmg→Charge→HelpingHand→STAB→Type1→Type2→random；每一步都floor。Gen3物理分支天气/FlashFire=1；特殊Burn=1 | III FRLG | CONFIRMED（普通主链，特殊招式另行） | [P2] CalculateBaseDamage、[P1]战斗命令；[B9] |
| Gen3屏障/多目标 | 单打屏障`floor(q/2)`；双打防守侧两只存活时屏障`2*floor(q/3)`（**不等同floor(2*q/3)**）；双打两目标减`floor(q/2)`；会心跳过屏障 | III FRLG | CONFIRMED | [P2] |
| Gen3普通最终路径 | 无天气/屏障/多目标/道具特性时：`x=(physical?max(1,burn?floor(q/2):q):q)+2; x=crit?2*x:x; x=floor(x*stabNum/stabDen); x=max(1,floor(x*type1Num/type1Den)); x=max(1,floor(x*type2Num/type2Den)); damage=max(1,floor(x*R/100))`；免疫先返回0 | III FRLG | CONFIRMED | [P1]、[P2] |
| Gen3常见倍率 | Burn=1/2（物理且无Guts）；Weather雨水/晴火3/2、雨火/晴水1/2；Flash Fire已触发火招3/2；Critical=2、DoubleDmg=2、Charge电招=2、Helping Hand=3/2、STAB=3/2；未触发均1；Stockpile消耗1/2/3层时倍率1/2/3；Type1/Type2各为0、1/2、1、2。全部按主链逐步floor，属性非零倍率造成0时单独提升到1 | III FRLG | CONFIRMED（普通主链常数） | [P1]、[P2]、[B9] |
| Gen3随机位置 | STAB/两属性之后才`floor(x*R/100)`，R=100-(rand16%16)，即85..100 | III FRLG | CONFIRMED | [P1] ApplyRandomDmgMultiplier |
| 现代初始/前置链 | `x=q+2`；依次Targets→ParentalBond→Weather→GlaiveRush，每步RD；Targets常规多目标3/4，PB子击VII+1/4（VI为1/2）；不适用项1；会心再`x=floor(x*critNum/critDen)` | V–IX（各机制按出现世代）；VI+会心3/2、V为2 | CONFIRMED（文档） | [B9]、[S1]、Smogon gen789源码 |
| 现代随机/后置链 | `x=floor(x*R/100); x=RD(x,stabNum,stabDen); x=floor(x*typeNum/typeDen); x=burn?floor(x/2):x; x=RD(x,otherNum,4096)`；免疫0，其余通常最少1；现代会心与属性也明确floor | VI–IX普通核心（无Z/极巨/太晶） | CONFIRMED | [B9]、[S2] getFinalDamage |
| 现代普通天气/STAB/灼伤 | 雨水/晴火3/2、雨火/晴水1/2（无Cloud Nine/Air Lock）；普通同属性STAB3/2、Adaptability为2；灼伤物理末段1/2，无Guts，Gen6+ Facade不因此减伤；普通免疫type=0直接0 | VI–IX普通战斗 | CONFIRMED | [B9]、[S2] |
| other链接 | 从M=4096开始，对每个整数定点modifier m按规定顺序`M=RU(M,m,4096)`；最终用`RD(x,M,4096)`；不可把每个其他加成逐次对damage取整替代modifier链接 | V–IX | CONFIRMED（链接形式）；完整特殊规则见U5 | [B9]、[S1] |
| 会心伤害 | Gen3–5×2；Gen6+×3/2；会心忽略攻击者负能力阶级、防守者正能力阶级、屏障；Gen3起仍受灼伤影响 | III–IX | CONFIRMED | [P1]、[P2]、[B10] |
| 会心概率，stage从0计 | Gen3–5：[1/16,1/8,1/4,1/3,1/2]；Gen6：[1/16,1/8,1/2,1,1]；Gen7+：[1/24,1/8,1/2,1,1]；高于表末截到末项 | III–IX | CONFIRMED（规则概率） | [P1] sCriticalHitChance={16,8,4,3,2}；[B10] |
| FRLG随机实现 | `crit = rand16 % denominator === 0`；因此分母3实际计数21846/65536而非严格1/3（取模偏差）；现代新RNG项目若选择无偏抽样是显式实现选择 | III FRLG | CONFIRMED | [P1] |

**分类回归例子：** Shadow Ball（Ghost）在Gen3为物理，现代为特殊；Bite（Dark）在Gen3为特殊、现代为物理。Modern开启物理/特殊分离，不自动决定要不要同步现代会心、天气、屏障、徽章能力加成等其余战斗规则，冻结时应分开声明。

## 7. UNCONFIRMED清单与冻结约束

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| U1 现代非等等级EXP低层 | 已确认除5/指数2.5/+1及文档舍入顺序；**未确认**每个现代游戏实际pow/sqrt/定点精度与中间位宽。167等非等等级推导不能标为实机测量 | VII–IX | UNCONFIRMED | 已查[B1]、[S3]首页、pret Gen3；没有现代原机函数实现 |
| U2 延迟进化完整条件 | 普通到等级未进化及4915/4096已确认；时间/地点/性别/持有物/招式等复合进化条件的完整奖励判定未逐种确认 | VI–IX | UNCONFIRMED | [B1]仅文字概要；[R1]仅说明等级进化；未找到权威穷举表 |
| U3 Gen5后置舍入歧义 | B1“up to V”与“V onward”文字范围重叠；7376示例已确认，但其他倍率组合及Gen5学习装置两次消息的原机取整全路径未确认 | V | UNCONFIRMED | [B1]内部表述重叠；[R3]不是足够精确的原机证据 |
| U4 Lv1迁移世代 | FRLG/Emerald表1、现代公开表0已确认；哪一代/哪一作改为0、是否另有入口归一化未查到。不能声称Gen3至9表在Lv1完全相同 | III–IX | UNCONFIRMED | [P4]/[P5]与[B1]/[K1]冲突 |
| U5 现代伤害完整极端域 | 普通主链及本页向量已确认；全部特殊招式、现代新增特性、溢出、团体战盾、太晶/极巨的逐项实现未逐一核验，不在普通路径金标准域 | VIII–IX及跨代特殊分支 | UNCONFIRMED | [B9]本身标不完整；[S2]有OF32/OF16但不能据此宣称每作全路径相同 |
| U6 float64“合法性格值差1” | 整数百分比是源码事实；原方案声称float写法在合法能力值上必有偏差，本次未找到反例，raw1..100000枚举亦未见差异 | 项目理由陈述 | UNCONFIRMED | [P2]/[B12]支持整数形式；不支持所声称具体float bug |

EV上限Gen6、affection两心有明确高优先级文档，仍保留Serebii冲突；本次没有声称另行对XY原机做独立二进制验证。不得用低优先级的fan expansion冒充原作反编译（其实现仅浏览排查，没有采用作现代零误差依据）。

## 8. ≥40组金标准测试向量

**共101组CONFIRMED整数基准，误差要求0。** 01–39现代成长表直接取[B1]公开数字并以[K1]交叉核验，40–45取pret的Gen3 Lv1字面量；46–67按pret原始整数步骤复算；68–75特意选L=Lp使缩放严格为1，避开U1；76为[B1]已发表Gen5示例；77专防先合并/后加成错误；78–93是文档常量和上限边界；94–97为[B9]已发表伤害示例两端，98–101为[P1]/[P2]/[S2]整数链边界。

这里的函数名只是test.each的目标标签，并非已有接口或业务代码。每行输入JSON可直接读取为数据；expected全部为具体整数。growthModern的Lv1=0按现代公开表；growthGen3=1按原始源码，二者不得混测。stat输入iv是已解析的有效IV；ev=255的行仅用于classic或底层能力计算，不能绕过modern输入上限验证。EXP输入的t/e/v/f/p为分母4096的整数分子；p未给默认4096。expGen3的s为存活参战数、h为存活持有者数，share为本接收者是否持有；这些用例接收者均存活、未Lv100。

伤害用例默认单打，无天气、屏障、道具/特性，stab/type未给为1，burn未给为false，R给定而非重新随机；P已是有效威力，A/D已是对应类别的有效能力，98/99显式物理；其余类别的灼伤无关。现代p=1、无项目软上限；自定义cap、capture系数必须另建项目设计测试，不能混进原作golden数量。

| # | 目标标签 | 具体输入 | 期望整数 | 状态 | 来源 |
|---|---|---|---:|---|---|
| 01 | `growthModern` | `{"curve":"erratic","level":1}` | 0 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 02 | `growthModern` | `{"curve":"erratic","level":5}` | 237 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 03 | `growthModern` | `{"curve":"erratic","level":14}` | 4719 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 04 | `growthModern` | `{"curve":"erratic","level":50}` | 125000 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 05 | `growthModern` | `{"curve":"erratic","level":100}` | 600000 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 06 | `growthModern` | `{"curve":"fast","level":1}` | 0 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 07 | `growthModern` | `{"curve":"fast","level":5}` | 100 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 08 | `growthModern` | `{"curve":"fast","level":14}` | 2195 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 09 | `growthModern` | `{"curve":"fast","level":50}` | 100000 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 10 | `growthModern` | `{"curve":"fast","level":100}` | 800000 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 11 | `growthModern` | `{"curve":"mediumFast","level":1}` | 0 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 12 | `growthModern` | `{"curve":"mediumFast","level":5}` | 125 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 13 | `growthModern` | `{"curve":"mediumFast","level":14}` | 2744 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 14 | `growthModern` | `{"curve":"mediumFast","level":50}` | 125000 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 15 | `growthModern` | `{"curve":"mediumFast","level":100}` | 1000000 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 16 | `growthModern` | `{"curve":"mediumSlow","level":1}` | 0 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 17 | `growthModern` | `{"curve":"mediumSlow","level":5}` | 135 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 18 | `growthModern` | `{"curve":"mediumSlow","level":14}` | 1612 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 19 | `growthModern` | `{"curve":"mediumSlow","level":50}` | 117360 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 20 | `growthModern` | `{"curve":"mediumSlow","level":100}` | 1059860 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 21 | `growthModern` | `{"curve":"slow","level":1}` | 0 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 22 | `growthModern` | `{"curve":"slow","level":5}` | 156 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 23 | `growthModern` | `{"curve":"slow","level":14}` | 3430 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 24 | `growthModern` | `{"curve":"slow","level":50}` | 156250 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 25 | `growthModern` | `{"curve":"slow","level":100}` | 1250000 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 26 | `growthModern` | `{"curve":"fluctuating","level":1}` | 0 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 27 | `growthModern` | `{"curve":"fluctuating","level":5}` | 65 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 28 | `growthModern` | `{"curve":"fluctuating","level":14}` | 1591 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 29 | `growthModern` | `{"curve":"fluctuating","level":50}` | 142500 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 30 | `growthModern` | `{"curve":"fluctuating","level":100}` | 1640000 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 31 | `growthModern` | `{"curve":"erratic","level":51}` | 131324 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 32 | `growthModern` | `{"curve":"erratic","level":68}` | 257834 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 33 | `growthModern` | `{"curve":"erratic","level":69}` | 267406 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 34 | `growthModern` | `{"curve":"erratic","level":98}` | 583539 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 35 | `growthModern` | `{"curve":"erratic","level":99}` | 591882 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 36 | `growthModern` | `{"curve":"fluctuating","level":15}` | 1957 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 37 | `growthModern` | `{"curve":"fluctuating","level":16}` | 2457 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 38 | `growthModern` | `{"curve":"fluctuating","level":36}` | 46656 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 39 | `growthModern` | `{"curve":"fluctuating","level":37}` | 50653 | CONFIRMED | [B1]、[K1]（n≥2另[P4]/[P5]） |
| 40 | `growthGen3` | `{"curve":"erratic","level":1}` | 1 | CONFIRMED | [P4]、[P5] |
| 41 | `growthGen3` | `{"curve":"fast","level":1}` | 1 | CONFIRMED | [P4]、[P5] |
| 42 | `growthGen3` | `{"curve":"mediumFast","level":1}` | 1 | CONFIRMED | [P4]、[P5] |
| 43 | `growthGen3` | `{"curve":"mediumSlow","level":1}` | 1 | CONFIRMED | [P4]、[P5] |
| 44 | `growthGen3` | `{"curve":"slow","level":1}` | 1 | CONFIRMED | [P4]、[P5] |
| 45 | `growthGen3` | `{"curve":"fluctuating","level":1}` | 1 | CONFIRMED | [P4]、[P5] |
| 46 | `expGen3` | `{"b":64,"L":5,"s":1,"h":0,"sent":true,"share":false,"egg":false,"trainer":false,"traded":false}` | 45 | CONFIRMED | [P1] |
| 47 | `expGen3` | `{"b":64,"L":5,"s":1,"h":0,"sent":true,"share":false,"egg":false,"trainer":true,"traded":false}` | 67 | CONFIRMED | [P1] |
| 48 | `expGen3` | `{"b":64,"L":5,"s":1,"h":0,"sent":true,"share":false,"egg":true,"trainer":true,"traded":true}` | 150 | CONFIRMED | [P1] |
| 49 | `expGen3` | `{"b":64,"L":10,"s":2,"h":0,"sent":true,"share":false,"egg":false,"trainer":true,"traded":false}` | 67 | CONFIRMED | [P1] |
| 50 | `expGen3` | `{"b":64,"L":5,"s":1,"h":1,"sent":true,"share":false,"egg":false,"trainer":true,"traded":false}` | 33 | CONFIRMED | [P1] |
| 51 | `expGen3` | `{"b":64,"L":5,"s":1,"h":1,"sent":false,"share":true,"egg":false,"trainer":true,"traded":false}` | 33 | CONFIRMED | [P1] |
| 52 | `expGen3` | `{"b":64,"L":5,"s":1,"h":1,"sent":true,"share":true,"egg":false,"trainer":true,"traded":false}` | 66 | CONFIRMED | [P1] |
| 53 | `expGen3` | `{"b":64,"L":10,"s":2,"h":2,"sent":true,"share":true,"egg":false,"trainer":false,"traded":false}` | 44 | CONFIRMED | [P1] |
| 54 | `expGen3` | `{"b":1,"L":1,"s":1,"h":0,"sent":true,"share":false,"egg":false,"trainer":false,"traded":false}` | 1 | CONFIRMED | [P1] |
| 55 | `stat` | `{"base":49,"iv":31,"ev":0,"level":5,"nature":100}` | 11 | CONFIRMED | [P2]、[B12] |
| 56 | `stat` | `{"base":49,"iv":31,"ev":252,"level":50,"nature":100}` | 101 | CONFIRMED | [P2]、[B12] |
| 57 | `stat` | `{"base":49,"iv":31,"ev":252,"level":50,"nature":110}` | 111 | CONFIRMED | [P2]、[B12] |
| 58 | `stat` | `{"base":49,"iv":31,"ev":252,"level":50,"nature":90}` | 90 | CONFIRMED | [P2]、[B12] |
| 59 | `stat` | `{"base":65,"iv":31,"ev":0,"level":50,"nature":110}` | 93 | CONFIRMED | [P2]、[B12] |
| 60 | `stat` | `{"base":100,"iv":31,"ev":255,"level":100,"nature":100}` | 299 | CONFIRMED | [P2]、[B12] |
| 61 | `stat` | `{"base":100,"iv":31,"ev":252,"level":100,"nature":100}` | 299 | CONFIRMED | [P2]、[B12] |
| 62 | `stat` | `{"base":49,"iv":0,"ev":0,"level":50,"nature":100}` | 54 | CONFIRMED | [P2]、[B12] |
| 63 | `stat` | `{"base":49,"iv":31,"ev":0,"level":50,"nature":100}` | 69 | CONFIRMED | [P2]、[B12] |
| 64 | `hp` | `{"base":45,"iv":31,"ev":0,"level":5}` | 21 | CONFIRMED | [P2]、[B12] |
| 65 | `hp` | `{"base":45,"iv":31,"ev":252,"level":50}` | 152 | CONFIRMED | [P2]、[B12] |
| 66 | `hp` | `{"base":45,"iv":0,"ev":0,"level":50}` | 105 | CONFIRMED | [P2]、[B12] |
| 67 | `hp` | `{"species":"shedinja","base":1,"iv":31,"ev":252,"level":100}` | 1 | CONFIRMED | [P2]、[B12] |
| 68 | `expModern` | `{"b":64,"L":10,"Lp":10,"s":1,"t":4096,"e":4096,"v":4096,"f":4096}` | 129 | CONFIRMED | [B1] |
| 69 | `expModern` | `{"b":64,"L":10,"Lp":10,"s":2,"t":4096,"e":4096,"v":4096,"f":4096}` | 65 | CONFIRMED | [B1] |
| 70 | `expModern` | `{"b":64,"L":10,"Lp":10,"s":1,"t":6144,"e":4096,"v":4096,"f":4096}` | 193 | CONFIRMED | [B1] |
| 71 | `expModern` | `{"b":64,"L":10,"Lp":10,"s":1,"t":6963,"e":4096,"v":4096,"f":4096}` | 219 | CONFIRMED | [B1] |
| 72 | `expModern` | `{"b":64,"L":10,"Lp":10,"s":1,"t":4096,"e":6144,"v":4096,"f":4096}` | 193 | CONFIRMED | [B1] |
| 73 | `expModern` | `{"b":64,"L":10,"Lp":10,"s":1,"t":4096,"e":4096,"v":4915,"f":4096}` | 155 | CONFIRMED | [B1] |
| 74 | `expModern` | `{"b":64,"L":10,"Lp":10,"s":1,"t":4096,"e":4096,"v":4096,"f":4915}` | 155 | CONFIRMED | [B1] |
| 75 | `expModern` | `{"b":64,"L":10,"Lp":10,"s":1,"t":6144,"e":6144,"v":4915,"f":4915}` | 416 | CONFIRMED | [B1] |
| 76 | `expGen5` | `{"b":306,"L":62,"Lp":55,"s":1,"t":6963,"e":4096,"p":4096,"trainer":false}` | 7376 | CONFIRMED | [B1] 文中示例 |
| 77 | `expGen3` | `{"b":64,"L":10,"s":1,"h":1,"sent":true,"share":true,"egg":false,"trainer":true,"traded":false}` | 135 | CONFIRMED | [P1] |
| 78 | `candyFaceValue` | `{"size":"XS","gen":8}` | 100 | CONFIRMED | [B8] |
| 79 | `candyFaceValue` | `{"size":"S","gen":8}` | 800 | CONFIRMED | [B8] |
| 80 | `candyFaceValue` | `{"size":"M","gen":8}` | 3000 | CONFIRMED | [B8] |
| 81 | `candyFaceValue` | `{"size":"L","gen":8}` | 10000 | CONFIRMED | [B8] |
| 82 | `candyFaceValue` | `{"size":"XL","gen":8}` | 30000 | CONFIRMED | [B8] |
| 83 | `evGain` | `{"gen":3,"current":254,"total":500,"gain":3}` | 255 | CONFIRMED | [P2]、[P3]、[B5] |
| 84 | `evGain` | `{"gen":9,"current":251,"total":500,"gain":3}` | 252 | CONFIRMED | [B5] |
| 85 | `evGain` | `{"gen":9,"current":100,"total":509,"gain":3}` | 101 | CONFIRMED | [B5] |
| 86 | `evGain` | `{"gen":9,"current":100,"total":510,"gain":3}` | 100 | CONFIRMED | [B5] |
| 87 | `evItem` | `{"gen":3,"current":95,"total":400,"item":"vitamin"}` | 100 | CONFIRMED | [P2]、[P3]、[B5] |
| 88 | `evItem` | `{"gen":3,"current":100,"total":400,"item":"vitamin"}` | 100 | CONFIRMED | [P2]、[P3]、[B5] |
| 89 | `evItem` | `{"gen":9,"current":250,"total":500,"item":"vitamin"}` | 252 | CONFIRMED | [B5] |
| 90 | `evItem` | `{"gen":5,"current":100,"total":400,"item":"feather"}` | 101 | CONFIRMED | [B5] |
| 91 | `evItem` | `{"gen":4,"current":252,"item":"berry"}` | 100 | CONFIRMED | [B5]、[B13] |
| 92 | `evItem` | `{"gen":9,"current":252,"item":"berry"}` | 242 | CONFIRMED | [B5]、[B13] |
| 93 | `evItem` | `{"gen":9,"current":7,"item":"berry"}` | 0 | CONFIRMED | [B5]、[B13] |
| 94 | `damageModern` | `{"L":75,"P":65,"A":123,"D":163,"R":85,"crit":false,"stab":[3,2],"type":[4,1]}` | 168 | CONFIRMED | [B9]、[S2] |
| 95 | `damageModern` | `{"L":75,"P":65,"A":123,"D":163,"R":100,"crit":false,"stab":[3,2],"type":[4,1]}` | 196 | CONFIRMED | [B9]、[S2] |
| 96 | `damageModern` | `{"L":75,"P":71,"A":123,"D":163,"R":85,"crit":true,"stab":[3,2],"type":[4,1]}` | 268 | CONFIRMED | [B9]、[S2] |
| 97 | `damageModern` | `{"L":75,"P":71,"A":123,"D":163,"R":100,"crit":true,"stab":[3,2],"type":[4,1]}` | 324 | CONFIRMED | [B9]、[S2] |
| 98 | `damageGen3` | `{"L":50,"P":40,"A":100,"D":100,"R":100,"crit":false,"burn":true,"category":"physical"}` | 10 | CONFIRMED | [P1]、[P2] |
| 99 | `damageModern` | `{"L":50,"P":40,"A":100,"D":100,"R":100,"crit":false,"burn":true,"category":"physical"}` | 9 | CONFIRMED | [B9]、[S2] |
| 100 | `damageGen3` | `{"L":50,"P":40,"A":100,"D":100,"R":100,"crit":true}` | 38 | CONFIRMED | [P1]、[P2] |
| 101 | `damageModern` | `{"L":50,"P":40,"A":100,"D":100,"R":100,"crit":true}` | 28 | CONFIRMED | [B9]、[S2] |

### 向量手算审计点

| 项目 | 精确公式或数值 | 适用世代 | 状态(CONFIRMED/UNCONFIRMED) | 来源 |
|---|---|---|---|---|
| #47 FRLG初战 | floor(64*5/7)=45 → floor(45*3/2)=67 | III | CONFIRMED | [P1] |
| #77先合并份额 | B=floor(640/7)=91，参战/持有各floor(91/2)=45；(45+45)*3/2=135 | III | CONFIRMED | [P1] |
| #75逐步倍率 | B=128，缩放1，加1为129；RD129×1.5=193；RD193×1.5=289；RD289×4915/4096=347；RD347×4915/4096=416 | VII–IX文档普通结算 | CONFIRMED | [B1] |
| #76已发表Gen5示例 | B=3794；A=134、C=127；num=207857、den=181766；floor(3794*207857/181766)+1=4339；RD(4339,6963,4096)=7376 | V | CONFIRMED | [B1] |
| #94/#95现代伤害 | q+2=33；R85时floor(33*.85)=28，RD(28,3,2)=42，再×4=168；R100时RD(33,3,2)=49，再×4=196 | VI普通伤害 | CONFIRMED | [B9]、[S2] |
| #98/#99灼伤位置 | q=17；Gen3 floor(17/2)+2=10；modern先q+2=19，末段floor(19/2)=9 | III vs现代 | CONFIRMED | [P2]、[S2] |

## 9. 与已批准方案§2.4的偏差

**共7条需纠正或显式区分的偏差**（D3/D7涉及该方案相邻§4与论证，不是假称§2.4正文已有那句话）。其中最重要的数值差异是D1：现代后置奖励的逐步half-down/定点常量与“全倍率末尾一次floor”不同，已有#75的416对417反例。a=1、后排0.5、现代EV252/510、SV极限特训Lv50、薄荷不改实际性格、糖果面额及能力值floor本身得到支持，不应为了平衡再把这些已确认事实改写。

| # | 方案写的 | 实际是 | 建议如何处理 | 状态 / 来源 |
|---|---|---|---|---|
| D1 | ΔEXP=max(1,floor((floor(B_share*S)+1)*egg*trade*friend*capture*C))，后置一起floor | 现代顺序trade→egg→v→f→p，各步RD；v/f是4915/4096，异语言trade是6963/4096；Gen6 f另为floor6/5 | 将“原作经验结算”与“项目capture/cap末尾衰减”分两步；冻结取整与倍率整数分子，#75必须416。若保留原方案417则明确叫项目自定义，不能称原作整数精确 | CONFIRMED，[B1] |
| D2 | modern正文未列v，§4怀疑机制不存在、默认关闭 | 到等级而未进化经验奖励存在，VI+ v=4915/4096 | 默认关闭可作为明确的设计取舍，但不能写成无此机制；若“完整现代成长”包含它，加入独立条件/字段并先解决U2 | CONFIRMED，[B1]、[R1] |
| D3 | §4称“Gen9已移除该加成”；f_friend容易被误解为每代friendship≥220 | Gen6–USUM看独立affection≥50；SwSh/BDSP/SV看friendship≥220，SV保留 | 更新时代标签与阈值，现代SV默认f仍可开；不要把affection与friendship混存为同一旧世代字段 | CONFIRMED，[B1]、[B3]、[B4] |
| D4 | 六曲线未单列Lv1，易按统一公式宣称Gen3→9完全一致 | Gen3源码表[1]=1，现代公开表[1]=0；B1对Gen3的概括与pret冲突 | 显式区分classic原始表与modern门槛；本项目若所有存档统一0，应记为Gen3的主动归一化，U4保留 | CONFIRMED冲突，[P4]、[P5]、[B1] |
| D5 | 同一式外包max(1,...)，同时hard模式≥cap时C=0 | max(1,floor(x*0))恒1，不可能硬停 | 先处理“不应获得EXP”的资格/Lv100/hard，返回0；再对普通获益套最小值。该bug是项目公式自相矛盾，不是原作争议 | CONFIRMED（代数反例），方案§2.4 |
| D6 | “四层再平衡”把后排50%列成再削减一层；r_bench可降0.35，capture可降0.75，糖果也乘cap | 50%原本就是现代基线；只有低于0.50才是额外削减。徽章软上限、capture折扣、糖果衰减均非原作现代机制；指数计算零误差尚有U1 | 保留授权的平衡设计但标为项目规则，原作golden与项目cap测试分别命名；不要拿本项目公式自算的输出证明“原作一致” | CONFIRMED，[B1]、[B2]、[B8]；U1保留 |
| D7 | §1/§2.4论证称floor(stat*1.1)必会在某些整数能力值差1 | 源码确用整数百分比，但本次没找到合法能力值反例，raw1..100000枚举无差异 | 继续使用整数百分比，以对齐源码/显式取整为理由；删除未经验证的“必出bug”事实断言或附真实反例 | UNCONFIRMED（所称float bug），[P2]、[B12] |

额外兼容性说明（不另计偏差）：Lv50特训正确对应Gen9而非Gen8；“Gen5起等级差缩放”必须补写Gen6例外；高阶伤害取整与会心规则需用明确battle rules字段选定，物理/特殊分离单一开关不足以表达其余差异。冻结现代普通EXP非等等级的“原机零误差”承诺前，仍须补齐U1的证据，或将当前实现明确命名为文档数学式实现；本页已有101组能独立落地的整数门禁不需要等待该未知项。

## 10. 产出与核验记录

仅创建/写入本文件。查阅与计算在内存/命令参数中进行，没有保存下载资料、脚本、ROM或素材，没有创建其他产物。测试值用独立算术逐项复算，六成长表还对照公开600项数组；101行均给出固定整数，没有用future业务函数回填expected。本文件落盘后已复核101个expected，算术不一致0项、编号连续；15个Markdown表结构完整，来源标识均有链接定义；落盘前后其他12个文档哈希相同，仅新增本文件；共享目录中协调者/其他工人的新增或修改不属于本任务写入，不能据全目录差异误称本任务修改了它们。


[P1]: https://github.com/pret/pokefirered/blob/ce6406d8c2eaf46d543c8a2606de0c3cb1951982/src/battle_script_commands.c#L3113
[P2]: https://github.com/pret/pokefirered/blob/ce6406d8c2eaf46d543c8a2606de0c3cb1951982/src/pokemon.c#L2102
[P3]: https://github.com/pret/pokefirered/blob/ce6406d8c2eaf46d543c8a2606de0c3cb1951982/include/constants/pokemon.h
[P4]: https://github.com/pret/pokefirered/blob/ce6406d8c2eaf46d543c8a2606de0c3cb1951982/src/data/pokemon/experience_tables.h
[P5]: https://github.com/pret/pokeemerald/blob/18a8c35919243a267d59263fabfcc201a143e3f6/src/data/pokemon/experience_tables.h
[P6]: https://github.com/pret/pokefirered/blob/ce6406d8c2eaf46d543c8a2606de0c3cb1951982/src/data/pokemon/species_info.h
[B1]: https://bulbapedia.bulbagarden.net/w/index.php?title=Experience&oldid=4668254
[B2]: https://bulbapedia.bulbagarden.net/wiki/Exp._Share#Legacy
[B3]: https://bulbapedia.bulbagarden.net/wiki/Affection#Affection_benefits
[B4]: https://bulbapedia.bulbagarden.net/wiki/Friendship#Generation_IX
[B5]: https://bulbapedia.bulbagarden.net/wiki/Effort_values#Generation_VI
[B6]: https://bulbapedia.bulbagarden.net/wiki/Hyper_Training#Mechanics
[B7]: https://bulbapedia.bulbagarden.net/wiki/Mint#Effect
[B8]: https://bulbapedia.bulbagarden.net/wiki/Exp._Candy#List_of_Exp._Candy
[B9]: https://bulbapedia.bulbagarden.net/wiki/Damage#Generation_V_onward
[B10]: https://bulbapedia.bulbagarden.net/wiki/Critical_hit#Generation_II_onwards
[B11]: https://bulbapedia.bulbagarden.net/wiki/Move_category#Type-based_categories
[B12]: https://bulbapedia.bulbagarden.net/wiki/Stat#Generation_III_onward
[B13]: https://bulbapedia.bulbagarden.net/wiki/Pomeg_Berry#Effect
[S1]: https://www.smogon.com/bw/articles/bw_complete_damage_formula
[S2]: https://github.com/smogon/damage-calc/blob/a47b552c30c132c692c57e848691ffebaf17639b/calc/src/mechanics/util.ts
[S3]: https://www.smogon.com/forums/threads/sun-moon-battle-mechanics-research.3586701/
[K1]: https://github.com/kwsch/PKHeX/blob/783ab16ef8b38175b00e5b7538a13f13774d7beb/PKHeX.Core/PKM/Util/Experience.cs
[K2]: https://github.com/kwsch/PKHeX/blob/783ab16ef8b38175b00e5b7538a13f13774d7beb/PKHeX.Core/PKM/PK7.cs
[R1]: https://www.serebii.net/xy/exp.shtml
[R2]: https://www.serebii.net/games/evs.shtml
[R3]: https://www.serebii.net/games/exp.shtml
[R4]: https://www.serebii.net/scarletviolet/friendship.shtml

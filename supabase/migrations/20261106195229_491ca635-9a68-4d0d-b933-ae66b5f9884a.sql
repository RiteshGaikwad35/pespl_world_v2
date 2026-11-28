
update public.products set main_image='/__l5e/assets-v1/64bd1e1a-14f3-4d58-ae27-c3194958308c/biodrum-rooftop-install.jpg' where slug='biodrum-mbbr-stp';
update public.products set main_image='/__l5e/assets-v1/44c79504-d566-4240-93c6-0525a6575962/biodrum-filters-site.jpg' where slug='filtration-systems';
insert into public.product_media(product_id,url,alt,caption,display_order,publication_status)
select p.id, v.u, v.a, v.c, v.o, v.s::public.pub_status from public.products p, (values
 ('/__l5e/assets-v1/c25b6b08-9470-47a2-997b-91f5d2235157/biodrum-stacked-modules.jpg','Stacked BIODRUM modules with pressure filters','Stacked modules with dual media and carbon filters',1,'published'),
 ('/__l5e/assets-v1/64bd1e1a-14f3-4d58-ae27-c3194958308c/biodrum-rooftop-install.jpg','BIODRUM STP installed on a building terrace','Terrace installation',2,'published'),
 ('/__l5e/assets-v1/53703147-41e9-4b30-a578-504d8dc45506/biodrum-site-install.jpg','BIODRUM module beside a residential building','Above-ground installation',3,'published'),
 ('/__l5e/assets-v1/1e97100a-81c1-49aa-ac0d-6c3708617c3c/biodrum-ground-install.jpg','BIODRUM modules with filters at a project site','Site installation',4,'published'),
 ('/__l5e/assets-v1/6d9cc28c-c100-441c-a8ca-d96f3aab8aba/biodrum-open-site.jpg','BIODRUM modules in an open excavation','Below-grade installation',5,'published'),
 ('/__l5e/assets-v1/2cfc0784-201f-4005-81c1-61b11455669e/biodrum-basement-install.jpg','BIODRUM modules in a basement','Basement installation',6,'published'),
 ('/__l5e/assets-v1/3b9b264d-b2f7-40a3-ab11-0067b16d8998/biodrum-tower-install.jpg','Multi-level BIODRUM installation','Vertical stacking',7,'published'),
 ('/__l5e/assets-v1/44c79504-d566-4240-93c6-0525a6575962/biodrum-filters-site.jpg','BIODRUM with filters during installation','Installation in progress',8,'published'),
 ('/__l5e/assets-v1/50b74d8f-7176-4034-92ff-21060542ae3d/biodrum-module.png','BIODRUM module','BIODRUM module',9,'published'),
 ('/__l5e/assets-v1/2488d8c1-81d2-4f1e-8b29-2b012ebc9e54/mbbr-media.jpg','MBBR biofilm media carriers','MBBR media',10,'published'),
 ('/__l5e/assets-v1/83ccc045-3178-49da-b57f-977340aa5eec/stp-layout-drawing.png','STP layout drawing','Project layout drawing',11,'draft'),
 ('/__l5e/assets-v1/b6b9fbb9-4386-4031-9222-c685c9ecada3/stp-process-drawing.png','STP process flow drawing','Process flow drawing',12,'draft')
) as v(u,a,c,o,s) where p.slug='biodrum-mbbr-stp';
insert into public.resources(title,description,file_url,resource_type,display_order,publication_status) values
 ('Company brochure','PESPL product range, treatment processes and BIODRUM overview.','/__l5e/assets-v1/029dde68-5075-4ce0-abc9-5e6b41e8f1e0/pespl-company-brochure.pdf','brochure',1,'published'),
 ('BIODRUM product catalogue','Standard module capacities, dimensions and process comparison.','/__l5e/assets-v1/491cdca6-d222-4f95-83bd-0069d5e272e9/biodrum-product-catalogue.pdf','catalogue',2,'published');
